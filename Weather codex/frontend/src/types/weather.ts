export type UserRole = "admin" | "user";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
}

export interface WeatherLocation {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CurrentWeather {
  temperatureC: number;
  apparentTemperatureC: number;
  humidity: number;
  windSpeedKph: number;
  precipitationMm: number;
  pressureHpa: number;
  observedAt: string;
}

export interface DailyForecast {
  date: string;
  minTemperatureC: number;
  maxTemperatureC: number;
  precipitationMm: number;
  windSpeedKph: number;
}

export interface WeatherReport {
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: DailyForecast[];
  history: DailyForecast[];
}
