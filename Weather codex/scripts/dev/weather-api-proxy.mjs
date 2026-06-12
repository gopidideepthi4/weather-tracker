import { createServer } from "node:http";

const port = Number(process.env.WEATHER_PROXY_PORT ?? 8080);
const apiKey = process.env.OPENWEATHER_API_KEY;

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "http://localhost:5173",
    "access-control-allow-methods": "GET,OPTIONS",
    "access-control-allow-headers": "content-type,authorization",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(body));
}

function requireApiKey() {
  if (!apiKey) {
    const error = new Error("OPENWEATHER_API_KEY is not configured");
    error.statusCode = 500;
    throw error;
  }
}

async function fetchJson(url, failureMessage) {
  const response = await fetch(url);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.message ? `${failureMessage}: ${payload.message}` : failureMessage;
    const error = new Error(message);
    error.statusCode = response.status;
    error.details = payload;
    throw error;
  }

  return payload;
}

function dateKeyFromUnix(unixSeconds, timezoneOffsetSeconds = 0) {
  return new Date((unixSeconds + timezoneOffsetSeconds) * 1000).toISOString().slice(0, 10);
}

function normalizeForecastList(list, timezoneOffsetSeconds) {
  const byDate = new Map();

  for (const item of list ?? []) {
    const date = dateKeyFromUnix(item.dt, timezoneOffsetSeconds);
    const existing = byDate.get(date) ?? {
      date,
      minTemperatureC: Number.POSITIVE_INFINITY,
      maxTemperatureC: Number.NEGATIVE_INFINITY,
      precipitationMm: 0,
      windSpeedKph: 0
    };

    existing.minTemperatureC = Math.min(existing.minTemperatureC, item.main?.temp_min ?? item.main?.temp ?? 0);
    existing.maxTemperatureC = Math.max(existing.maxTemperatureC, item.main?.temp_max ?? item.main?.temp ?? 0);
    existing.precipitationMm += Number(item.rain?.["3h"] ?? item.snow?.["3h"] ?? 0);
    existing.windSpeedKph = Math.max(existing.windSpeedKph, Number(item.wind?.speed ?? 0) * 3.6);
    byDate.set(date, existing);
  }

  return [...byDate.values()]
    .filter((item) => Number.isFinite(item.minTemperatureC) && Number.isFinite(item.maxTemperatureC))
    .slice(0, 7);
}

function normalizeOpenMeteoDaily(daily) {
  return (daily?.time ?? []).map((date, index) => ({
    date,
    maxTemperatureC: Number(daily.temperature_2m_max?.[index] ?? 0),
    minTemperatureC: Number(daily.temperature_2m_min?.[index] ?? 0),
    precipitationMm: Number(daily.precipitation_sum?.[index] ?? 0),
    windSpeedKph: Number(daily.wind_speed_10m_max?.[index] ?? 0)
  }));
}

function isoDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

async function getOpenMeteoDaily(latitude, longitude, startDate, endDate) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max");
  url.searchParams.set("start_date", startDate);
  url.searchParams.set("end_date", endDate);
  url.searchParams.set("timezone", "auto");
  const data = await fetchJson(url, "Open-Meteo daily forecast request failed");
  return normalizeOpenMeteoDaily(data.daily);
}

async function getOpenMeteoIntelligence(city, fallbackReason) {
  const geocodeUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geocodeUrl.searchParams.set("name", city);
  geocodeUrl.searchParams.set("count", "1");
  geocodeUrl.searchParams.set("language", "en");
  geocodeUrl.searchParams.set("format", "json");
  const geocode = await fetchJson(geocodeUrl, "Open-Meteo geocoding request failed");
  const location = geocode?.results?.[0];

  if (!location) {
    const error = new Error(`No weather location found for ${city}`);
    error.statusCode = 404;
    throw error;
  }

  const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
  forecastUrl.searchParams.set("latitude", location.latitude);
  forecastUrl.searchParams.set("longitude", location.longitude);
  forecastUrl.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,pressure_msl,wind_speed_10m");
  forecastUrl.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max");
  forecastUrl.searchParams.set("forecast_days", "7");
  forecastUrl.searchParams.set("timezone", "auto");

  const [forecast, history] = await Promise.all([
    fetchJson(forecastUrl, "Open-Meteo forecast request failed"),
    getOpenMeteoHistory(location.latitude, location.longitude).catch(() => [])
  ]);

  return {
    location: {
      id: `${location.latitude}:${location.longitude}`,
      name: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      timezone: forecast.timezone
    },
    current: {
      temperatureC: Number(forecast.current.temperature_2m),
      apparentTemperatureC: Number(forecast.current.apparent_temperature),
      humidity: Number(forecast.current.relative_humidity_2m),
      precipitationMm: Number(forecast.current.precipitation),
      pressureHpa: Number(forecast.current.pressure_msl),
      windSpeedKph: Number(forecast.current.wind_speed_10m),
      observedAt: forecast.current.time
    },
    forecast: normalizeOpenMeteoDaily(forecast.daily),
    history,
    provider: "Open-Meteo",
    fallbackReason
  };
}

async function getOpenMeteoHistory(latitude, longitude) {
  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max");
  url.searchParams.set("start_date", isoDate(-8));
  url.searchParams.set("end_date", isoDate(-2));
  url.searchParams.set("timezone", "auto");
  const data = await fetchJson(url, "Open-Meteo historical request failed");
  return normalizeOpenMeteoDaily(data.daily);
}

async function getWeatherIntelligence(city) {
  requireApiKey();

  const geocodeUrl = new URL("https://api.openweathermap.org/geo/1.0/direct");
  geocodeUrl.searchParams.set("q", city);
  geocodeUrl.searchParams.set("limit", "1");
  geocodeUrl.searchParams.set("appid", apiKey);
  const geocode = await fetchJson(geocodeUrl, "OpenWeather geocoding request failed");
  const location = geocode?.[0];

  if (!location) {
    const error = new Error(`No weather location found for ${city}`);
    error.statusCode = 404;
    throw error;
  }

  const currentUrl = new URL("https://api.openweathermap.org/data/2.5/weather");
  currentUrl.searchParams.set("lat", location.lat);
  currentUrl.searchParams.set("lon", location.lon);
  currentUrl.searchParams.set("units", "metric");
  currentUrl.searchParams.set("appid", apiKey);

  const forecastUrl = new URL("https://api.openweathermap.org/data/2.5/forecast");
  forecastUrl.searchParams.set("lat", location.lat);
  forecastUrl.searchParams.set("lon", location.lon);
  forecastUrl.searchParams.set("units", "metric");
  forecastUrl.searchParams.set("appid", apiKey);

  const [current, forecast, openMeteoFuture, history] = await Promise.all([
    fetchJson(currentUrl, "OpenWeather current weather request failed"),
    fetchJson(forecastUrl, "OpenWeather forecast request failed"),
    getOpenMeteoDaily(location.lat, location.lon, isoDate(5), isoDate(7)).catch(() => []),
    getOpenMeteoHistory(location.lat, location.lon).catch(() => [])
  ]);

  const openWeatherDaily = normalizeForecastList(forecast.list, current.timezone);
  const forecastDates = new Set(openWeatherDaily.map((item) => item.date));
  const combinedForecast = [
    ...openWeatherDaily,
    ...openMeteoFuture.filter((item) => !forecastDates.has(item.date))
  ].slice(0, 7);

  return {
    location: {
      id: `${location.lat}:${location.lon}`,
      name: location.name,
      country: location.country,
      latitude: location.lat,
      longitude: location.lon,
      timezone: current.timezone ? `UTC${current.timezone >= 0 ? "+" : ""}${Math.round(current.timezone / 3600)}` : "auto"
    },
    current: {
      temperatureC: Number(current.main?.temp ?? 0),
      apparentTemperatureC: Number(current.main?.feels_like ?? current.main?.temp ?? 0),
      humidity: Number(current.main?.humidity ?? 0),
      windSpeedKph: Number(current.wind?.speed ?? 0) * 3.6,
      precipitationMm: Number(current.rain?.["1h"] ?? current.snow?.["1h"] ?? 0),
      pressureHpa: Number(current.main?.pressure ?? 0),
      observedAt: new Date(Number(current.dt ?? Date.now() / 1000) * 1000).toISOString()
    },
    forecast: combinedForecast,
    history,
    provider: "OpenWeatherMap"
  };
}

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  try {
    const url = new URL(request.url ?? "/", `http://localhost:${port}`);

    if (request.method === "GET" && url.pathname === "/api/v1/health") {
      sendJson(response, 200, { success: true, service: "weather-api-proxy", provider: "OpenWeatherMap" });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/v1/weather/intelligence") {
      const city = (url.searchParams.get("city") ?? "").trim();
      if (!city) {
        sendJson(response, 400, { success: false, error: { code: "VALIDATION_ERROR", message: "city query parameter is required" } });
        return;
      }

      let data;
      try {
        data = await getWeatherIntelligence(city);
      } catch (providerError) {
        if (providerError.statusCode !== 401 && providerError.statusCode !== 403) {
          throw providerError;
        }
        data = await getOpenMeteoIntelligence(city, "Configured API key was rejected by the keyed weather provider");
      }
      sendJson(response, 200, {
        success: true,
        data,
        meta: {
          provider: data.provider,
          timestamp: new Date().toISOString()
        }
      });
      return;
    }

    sendJson(response, 404, { success: false, error: { code: "NOT_FOUND", message: "Route not found" } });
  } catch (error) {
    sendJson(response, error.statusCode ?? 500, {
      success: false,
      error: {
        code: error.statusCode === 404 ? "LOCATION_NOT_FOUND" : "WEATHER_PROVIDER_ERROR",
        message: error.message
      }
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Weather API proxy is running at http://localhost:${port}`);
});
