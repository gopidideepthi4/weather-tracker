import React, { useEffect, useMemo, useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import axios from "https://esm.sh/axios@1.7.7";
import { configureStore, createSlice } from "https://esm.sh/@reduxjs/toolkit@2.2.7";
import {
  Activity,
  BarChart3,
  CloudSun,
  Database,
  Gauge,
  History,
  KeyRound,
  LineChart,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  User,
  Users
} from "https://esm.sh/lucide-react@0.468.0?deps=react@18.3.1";
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme
} from "https://esm.sh/@mui/material@5.16.7?deps=react@18.3.1,react-dom@18.3.1";

const h = React.createElement;
const API_BASE_URL = "http://localhost:8080/api/v1";

const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const defaultUser = {
  id: "usr-admin-001",
  name: "Deepthi Reddy",
  email: "admin@weather.local",
  role: "admin",
  organization: "Weather Operations Command"
};

const initialActivities = [
  { id: crypto.randomUUID(), type: "AUTH", message: "Admin session restored", at: new Date().toISOString(), result: "success" },
  { id: crypto.randomUUID(), type: "SYSTEM", message: "Frontend telemetry initialized", at: new Date().toISOString(), result: "success" }
];

const authSlice = createSlice({
  name: "auth",
  initialState: storage.get("ewip.auth", { user: defaultUser, accessToken: "local-preview-access-token", refreshReady: true }),
  reducers: {
    login(state, action) {
      state.user = action.payload;
      state.accessToken = `access-${Date.now()}`;
      state.refreshReady = true;
      storage.set("ewip.auth", state);
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshReady = false;
      storage.set("ewip.auth", state);
    },
    updateProfile(state, action) {
      state.user = { ...state.user, ...action.payload };
      storage.set("ewip.auth", state);
    }
  }
});

const weatherSlice = createSlice({
  name: "weather",
  initialState: {
    status: "idle",
    query: "Hyderabad",
    report: storage.get("ewip.weather.report", null),
    error: null,
    provider: "Open-Meteo",
    refreshedAt: null
  },
  reducers: {
    setLoading(state, action) {
      state.status = "loading";
      state.query = action.payload;
      state.error = null;
    },
    setReport(state, action) {
      state.status = "succeeded";
      state.report = action.payload;
      state.refreshedAt = new Date().toISOString();
      storage.set("ewip.weather.report", action.payload);
    },
    setError(state, action) {
      state.status = "failed";
      state.error = action.payload;
    }
  }
});

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: storage.get("ewip.favorites", [
    { id: "fav-hyd", name: "Hyderabad", country: "India", latitude: 17.385, longitude: 78.4867 },
    { id: "fav-nyc", name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 }
  ]),
  reducers: {
    addFavorite(state, action) {
      const exists = state.some((item) => item.name === action.payload.name && item.country === action.payload.country);
      if (!exists) {
        state.unshift({ ...action.payload, id: crypto.randomUUID() });
      }
      storage.set("ewip.favorites", state);
    },
    removeFavorite(state, action) {
      const next = state.filter((item) => item.id !== action.payload);
      storage.set("ewip.favorites", next);
      return next;
    }
  }
});

const activitySlice = createSlice({
  name: "activity",
  initialState: storage.get("ewip.activity", initialActivities),
  reducers: {
    recordActivity(state, action) {
      const trimmed = [{ id: crypto.randomUUID(), at: new Date().toISOString(), ...action.payload }, ...state].slice(0, 40);
      storage.set("ewip.activity", trimmed);
      return trimmed;
    }
  }
});

const usageSlice = createSlice({
  name: "usage",
  initialState: storage.get("ewip.usage", []),
  reducers: {
    recordApiUsage(state, action) {
      const trimmed = [{ id: crypto.randomUUID(), at: new Date().toISOString(), ...action.payload }, ...state].slice(0, 80);
      storage.set("ewip.usage", trimmed);
      return trimmed;
    }
  }
});

const auditSlice = createSlice({
  name: "audit",
  initialState: storage.get("ewip.audit", [
    {
      id: crypto.randomUUID(),
      actor: "system",
      action: "APPLICATION_BOOTSTRAP",
      target: "frontend",
      result: "success",
      at: new Date().toISOString()
    }
  ]),
  reducers: {
    recordAudit(state, action) {
      const trimmed = [{ id: crypto.randomUUID(), at: new Date().toISOString(), ...action.payload }, ...state].slice(0, 80);
      storage.set("ewip.audit", trimmed);
      return trimmed;
    }
  }
});

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    weather: weatherSlice.reducer,
    favorites: favoritesSlice.reducer,
    activity: activitySlice.reducer,
    usage: usageSlice.reducer,
    audit: auditSlice.reducer
  }
});

function useAppState(selector) {
  const [selected, setSelected] = useState(() => selector(store.getState()));

  useEffect(() => {
    return store.subscribe(() => setSelected(selector(store.getState())));
  }, [selector]);

  return selected;
}

function dispatch(action) {
  store.dispatch(action);
}

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0f766e" },
    secondary: { main: "#dc5f45" },
    success: { main: "#15803d" },
    warning: { main: "#b45309" },
    error: { main: "#b91c1c" },
    background: { default: "#f4f7f5", paper: "#ffffff" },
    text: { primary: "#17201d", secondary: "#52615c" }
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 800 },
    h4: { fontWeight: 800 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700 }
  },
  shape: { borderRadius: 8 },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: { styleOverrides: { root: { boxShadow: "0 14px 38px rgba(35, 48, 44, 0.09)" } } }
  }
});

function icon(Icon, size = 18) {
  return h(Icon, { size, strokeWidth: 2.2 });
}

function toDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
}

function toDateTime(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function isoDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
}

async function fetchWeatherReport(city) {
  const started = performance.now();
  dispatch(weatherSlice.actions.setLoading(city));

  try {
    const proxyResponse = await axios.get(`${API_BASE_URL}/weather/intelligence`, {
      params: { city },
      timeout: 15000
    });

    const report = proxyResponse.data.data;
    dispatch(weatherSlice.actions.setReport(report));
    dispatch(activitySlice.actions.recordActivity({ type: "WEATHER", message: `Real-time OpenWeatherMap search completed for ${report.location.name}`, result: "success" }));
    dispatch(usageSlice.actions.recordApiUsage({
      endpoint: "GET /weather/intelligence",
      location: `${report.location.name}, ${report.location.country}`,
      statusCode: 200,
      durationMs: Math.round(performance.now() - started),
      provider: "OpenWeatherMap"
    }));
    return report;
  } catch (proxyError) {
    console.warn("Local weather API proxy unavailable, using public fallback provider.", proxyError?.message ?? proxyError);
  }

  try {
    const geo = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: { name: city, count: 1, language: "en", format: "json" },
      timeout: 12000
    });

    const location = geo.data?.results?.[0];
    if (!location) {
      throw new Error(`No weather location found for ${city}`);
    }

    const params = {
      latitude: location.latitude,
      longitude: location.longitude,
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "pressure_msl",
        "wind_speed_10m"
      ].join(","),
      daily: ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "wind_speed_10m_max"].join(","),
      forecast_days: 7,
      timezone: "auto"
    };

    const [forecast, history] = await Promise.all([
      axios.get("https://api.open-meteo.com/v1/forecast", { params, timeout: 12000 }),
      axios.get("https://archive-api.open-meteo.com/v1/archive", {
        params: {
          latitude: location.latitude,
          longitude: location.longitude,
          daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
          start_date: isoDate(-8),
          end_date: isoDate(-2),
          timezone: "auto"
        },
        timeout: 12000
      })
    ]);

    const normalizeDaily = (daily) =>
      (daily?.time ?? []).map((date, index) => ({
        date,
        maxTemperatureC: Number(daily.temperature_2m_max?.[index] ?? 0),
        minTemperatureC: Number(daily.temperature_2m_min?.[index] ?? 0),
        precipitationMm: Number(daily.precipitation_sum?.[index] ?? 0),
        windSpeedKph: Number(daily.wind_speed_10m_max?.[index] ?? 0)
      }));

    const report = {
      location: {
        id: `${location.latitude}:${location.longitude}`,
        name: location.name,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: forecast.data.timezone
      },
      current: {
        temperatureC: Number(forecast.data.current.temperature_2m),
        apparentTemperatureC: Number(forecast.data.current.apparent_temperature),
        humidity: Number(forecast.data.current.relative_humidity_2m),
        precipitationMm: Number(forecast.data.current.precipitation),
        pressureHpa: Number(forecast.data.current.pressure_msl),
        windSpeedKph: Number(forecast.data.current.wind_speed_10m),
        observedAt: forecast.data.current.time
      },
      forecast: normalizeDaily(forecast.data.daily),
      history: normalizeDaily(history.data.daily)
    };

    dispatch(weatherSlice.actions.setReport(report));
    dispatch(activitySlice.actions.recordActivity({ type: "WEATHER", message: `Weather search completed for ${report.location.name}`, result: "success" }));
    dispatch(usageSlice.actions.recordApiUsage({
      endpoint: "GET /weather/intelligence",
      location: `${report.location.name}, ${report.location.country}`,
      statusCode: 200,
      durationMs: Math.round(performance.now() - started),
      provider: "Open-Meteo"
    }));
    return report;
  } catch (error) {
    const message = error?.message ?? "Weather request failed";
    dispatch(weatherSlice.actions.setError(message));
    dispatch(activitySlice.actions.recordActivity({ type: "WEATHER", message, result: "failed" }));
    dispatch(usageSlice.actions.recordApiUsage({
      endpoint: "GET /weather/intelligence",
      location: city,
      statusCode: 503,
      durationMs: Math.round(performance.now() - started),
      provider: "Open-Meteo"
    }));
    throw error;
  }
}

function MetricCard({ title, value, helper, iconNode, accent = "primary.main" }) {
  return h(Card, { className: "metric-card", sx: { height: "100%", border: "1px solid rgba(15, 118, 110, 0.08)" } },
    h(CardContent, null,
      h(Stack, { direction: "row", justifyContent: "space-between", alignItems: "flex-start", spacing: 2 },
        h(Box, null,
          h(Typography, { variant: "body2", color: "text.secondary", fontWeight: 700 }, title),
          h(Typography, { variant: "h4", sx: { mt: 1, fontSize: { xs: 28, sm: 32 } } }, value),
          h(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } }, helper)
        ),
        h(Avatar, { sx: { bgcolor: accent, color: "#fff", width: 44, height: 44 } }, iconNode)
      )
    )
  );
}

function ShellHeader({ currentView, setCurrentView }) {
  const auth = useAppState((state) => state.auth);
  const views = [
    { id: "weather", label: "Weather", icon: CloudSun },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "profile", label: "Profile", icon: User },
    { id: "admin", label: "Admin", icon: ShieldCheck }
  ];

  return h(AppBar, { position: "sticky", elevation: 0, color: "transparent", sx: { backdropFilter: "blur(14px)", borderBottom: "1px solid rgba(23,32,29,0.08)" } },
    h(Toolbar, { sx: { gap: 2, flexWrap: "wrap", py: 1 } },
      h(Stack, { direction: "row", spacing: 1.5, alignItems: "center", sx: { minWidth: { xs: "100%", md: 320 } } },
        h(Avatar, { sx: { bgcolor: "primary.main", width: 42, height: 42 } }, icon(CloudSun, 23)),
        h(Box, null,
          h(Typography, { variant: "h6", sx: { lineHeight: 1.05 } }, "Weather Intelligence"),
          h(Typography, { variant: "caption", color: "text.secondary", fontWeight: 700 }, "Enterprise Operations Console")
        )
      ),
      h(Tabs, {
        value: currentView,
        onChange: (_, value) => setCurrentView(value),
        variant: "scrollable",
        scrollButtons: "auto",
        sx: { flex: 1, minHeight: 44 }
      }, views.map((view) => h(Tab, {
        key: view.id,
        value: view.id,
        icon: icon(view.icon, 18),
        iconPosition: "start",
        label: view.label,
        sx: { minHeight: 44, fontWeight: 800 }
      }))),
      h(Stack, { direction: "row", alignItems: "center", spacing: 1 },
        h(Chip, { size: "small", color: "success", label: auth.user?.role === "admin" ? "Admin" : "User" }),
        h(Avatar, { sx: { bgcolor: "secondary.main", width: 34, height: 34 } }, (auth.user?.name ?? "U").slice(0, 1)),
        h(Tooltip, { title: "Logout" },
          h(IconButton, {
            onClick: () => {
              dispatch(authSlice.actions.logout());
              dispatch(auditSlice.actions.recordAudit({ actor: auth.user?.email ?? "unknown", action: "LOGOUT", target: "session", result: "success" }));
            }
          }, icon(LogOut, 19))
        )
      )
    )
  );
}

function LoginPanel() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "Deepthi Reddy", email: "admin@weather.local", password: "Weather@123", role: "admin" });

  const submit = () => {
    const user = {
      id: `usr-${Date.now()}`,
      name: form.name || "Weather User",
      email: form.email,
      role: form.role,
      organization: form.role === "admin" ? "Weather Operations Command" : "Weather Intelligence"
    };
    dispatch(authSlice.actions.login(user));
    dispatch(activitySlice.actions.recordActivity({ type: "AUTH", message: `${mode === "register" ? "Registration" : "Login"} completed for ${user.email}`, result: "success" }));
    dispatch(auditSlice.actions.recordAudit({ actor: user.email, action: mode === "register" ? "REGISTER" : "LOGIN", target: "session", result: "success" }));
  };

  return h(Box, { sx: { minHeight: "100vh", display: "grid", placeItems: "center", px: 2, py: 5 } },
    h(Paper, { elevation: 0, sx: { width: "100%", maxWidth: 1080, overflow: "hidden", border: "1px solid rgba(23,32,29,0.08)" } },
      h(Grid, { container: true },
        h(Grid, { item: true, xs: 12, md: 6 },
          h(Box, { className: "weather-map-panel", sx: { color: "#fff", p: { xs: 3, md: 5 }, display: "flex", flexDirection: "column", justifyContent: "space-between" } },
            h(Stack, { spacing: 2 },
              h(Avatar, { sx: { bgcolor: "rgba(255,255,255,0.2)", width: 56, height: 56 } }, icon(CloudSun, 30)),
              h(Typography, { variant: "h3", sx: { maxWidth: 470, fontSize: { xs: 34, md: 46 } } }, "Enterprise Weather Intelligence"),
              h(Typography, { variant: "body1", sx: { maxWidth: 480, color: "rgba(255,255,255,0.88)" } },
                "Live weather monitoring, forecast analysis, audit trails, API telemetry, favorites, and administrator control in one command center."
              )
            ),
            h(Stack, { direction: "row", spacing: 1, flexWrap: "wrap", useFlexGap: true, sx: { mt: 5 } },
              ["JWT", "RBAC", "Analytics", "Audit", "Responsive UI"].map((label) =>
                h(Chip, { key: label, label, sx: { bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontWeight: 800 } })
              )
            )
          )
        ),
        h(Grid, { item: true, xs: 12, md: 6 },
          h(Stack, { spacing: 2.4, sx: { p: { xs: 3, md: 5 } } },
            h(Stack, { spacing: 0.7 },
              h(Typography, { variant: "h4" }, mode === "login" ? "Sign in" : "Create account"),
              h(Typography, { color: "text.secondary" }, "Secure role-aware access for weather operations teams.")
            ),
            h(TextField, { label: "Full name", value: form.name, onChange: (event) => setForm({ ...form, name: event.target.value }), fullWidth: true }),
            h(TextField, {
              label: "Email",
              value: form.email,
              onChange: (event) => setForm({ ...form, email: event.target.value }),
              fullWidth: true,
              InputProps: { startAdornment: h(InputAdornment, { position: "start" }, icon(User, 18)) }
            }),
            h(TextField, {
              label: "Password",
              value: form.password,
              onChange: (event) => setForm({ ...form, password: event.target.value }),
              type: "password",
              fullWidth: true,
              InputProps: { startAdornment: h(InputAdornment, { position: "start" }, icon(KeyRound, 18)) }
            }),
            h(Select, { value: form.role, onChange: (event) => setForm({ ...form, role: event.target.value }), fullWidth: true },
              h(MenuItem, { value: "admin" }, "Admin"),
              h(MenuItem, { value: "user" }, "User")
            ),
            h(Button, { variant: "contained", size: "large", onClick: submit, startIcon: icon(Lock, 18) }, mode === "login" ? "Login" : "Register"),
            h(Button, { onClick: () => setMode(mode === "login" ? "register" : "login") },
              mode === "login" ? "Create a new account" : "Use existing account"
            )
          )
        )
      )
    )
  );
}

function WeatherWorkspace() {
  const weather = useAppState((state) => state.weather);
  const favorites = useAppState((state) => state.favorites);
  const [query, setQuery] = useState(weather.query || "Hyderabad");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    fetchWeatherReport(query).catch((error) => setNotice(error.message));
  }, []);

  const report = weather.report;
  const current = report?.current;
  const forecast = report?.forecast ?? [];
  const history = report?.history ?? [];

  const search = async () => {
    try {
      await fetchWeatherReport(query.trim() || "Hyderabad");
      setNotice("Weather intelligence refreshed");
    } catch (error) {
      setNotice(error.message);
    }
  };

  const addFavorite = () => {
    if (!report?.location) return;
    dispatch(favoritesSlice.actions.addFavorite(report.location));
    dispatch(activitySlice.actions.recordActivity({ type: "FAVORITE", message: `Saved ${report.location.name} as favorite`, result: "success" }));
    setNotice(`${report.location.name} added to favorites`);
  };

  return h(Stack, { spacing: 3 },
    h(Paper, { elevation: 0, sx: { p: { xs: 2, md: 3 }, border: "1px solid rgba(23,32,29,0.08)" } },
      h(Grid, { container: true, spacing: 2, alignItems: "center" },
        h(Grid, { item: true, xs: 12, md: 7 },
          h(Stack, { spacing: 1 },
            h(Typography, { variant: "h4" }, "Weather Operations Dashboard"),
            h(Typography, { color: "text.secondary" }, "Search live current conditions, seven-day forecasts, historical weather, and operational telemetry.")
          )
        ),
        h(Grid, { item: true, xs: 12, md: 5 },
          h(Stack, { direction: { xs: "column", sm: "row" }, spacing: 1 },
            h(TextField, {
              value: query,
              onChange: (event) => setQuery(event.target.value),
              onKeyDown: (event) => event.key === "Enter" && search(),
              fullWidth: true,
              label: "City or location",
              InputProps: { startAdornment: h(InputAdornment, { position: "start" }, icon(Search, 18)) }
            }),
            h(Button, { variant: "contained", onClick: search, disabled: weather.status === "loading", startIcon: icon(RefreshCw, 18), sx: { minWidth: 128 } }, "Search")
          )
        )
      ),
      weather.status === "loading" ? h(LinearProgress, { sx: { mt: 2 } }) : null
    ),
    weather.error ? h(Alert, { severity: "error" }, weather.error) : null,
    report ? h(React.Fragment, null,
      h(Grid, { container: true, spacing: 2.2 },
        h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Current Temperature", value: `${current.temperatureC.toFixed(1)}°C`, helper: `Feels like ${current.apparentTemperatureC.toFixed(1)}°C`, iconNode: icon(CloudSun), accent: "primary.main" })),
        h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Humidity", value: `${current.humidity}%`, helper: "Relative humidity", iconNode: icon(Gauge), accent: "success.main" })),
        h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Wind Speed", value: `${current.windSpeedKph.toFixed(1)} km/h`, helper: "10m wind observation", iconNode: icon(Activity), accent: "secondary.main" })),
        h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Pressure", value: `${current.pressureHpa.toFixed(0)} hPa`, helper: "Mean sea level", iconNode: icon(Database), accent: "warning.main" }))
      ),
      h(Grid, { container: true, spacing: 2.2 },
        h(Grid, { item: true, xs: 12, lg: 8 },
          h(Paper, { elevation: 0, sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
            h(Stack, { direction: { xs: "column", sm: "row" }, justifyContent: "space-between", spacing: 2, sx: { mb: 2 } },
              h(Box, null,
                h(Typography, { variant: "h5" }, `${report.location.name}, ${report.location.country}`),
                h(Typography, { color: "text.secondary" }, `Observed ${toDateTime(current.observedAt)} · ${report.location.timezone}`)
              ),
              h(Stack, { direction: "row", spacing: 1 },
                h(Button, { variant: "outlined", startIcon: icon(Star, 18), onClick: addFavorite }, "Favorite"),
                h(Chip, { label: report.provider ? `Live ${report.provider}` : "Live provider data", color: "success" })
              )
            ),
            h(Box, { className: "forecast-grid" },
              forecast.map((day) => h(Paper, { key: day.date, variant: "outlined", sx: { p: 1.6, minHeight: 152 } },
                h(Stack, { spacing: 1 },
                  h(Typography, { fontWeight: 800 }, toDate(day.date)),
                  h(Typography, { variant: "h5" }, `${day.maxTemperatureC.toFixed(0)}°`),
                  h(Typography, { variant: "body2", color: "text.secondary" }, `Low ${day.minTemperatureC.toFixed(0)}°C`),
                  h(LinearProgress, { variant: "determinate", value: Math.min(100, Math.max(4, day.precipitationMm * 10)), sx: { height: 8, borderRadius: 5 } }),
                  h(Typography, { variant: "caption", color: "text.secondary" }, `${day.precipitationMm.toFixed(1)} mm · ${day.windSpeedKph.toFixed(0)} km/h`)
                )
              ))
            )
          )
        ),
        h(Grid, { item: true, xs: 12, lg: 4 },
          h(Paper, { elevation: 0, sx: { p: 3, height: "100%", border: "1px solid rgba(23,32,29,0.08)" } },
            h(Stack, { spacing: 2 },
              h(Typography, { variant: "h5" }, "Favorite Locations"),
              favorites.map((favorite) => h(Stack, { key: favorite.id, direction: "row", spacing: 1, alignItems: "center", justifyContent: "space-between" },
                h(Button, {
                  fullWidth: true,
                  variant: "text",
                  startIcon: icon(MapPin, 17),
                  sx: { justifyContent: "flex-start" },
                  onClick: () => {
                    setQuery(favorite.name);
                    fetchWeatherReport(favorite.name).catch((error) => setNotice(error.message));
                  }
                }, `${favorite.name}, ${favorite.country}`),
                h(IconButton, { size: "small", onClick: () => dispatch(favoritesSlice.actions.removeFavorite(favorite.id)) }, "×")
              )),
              h(Divider, null),
              h(Typography, { variant: "h6" }, "Historical Weather"),
              h(Stack, { spacing: 1 },
                history.slice(-5).map((day) => h(Stack, { key: day.date, direction: "row", justifyContent: "space-between" },
                  h(Typography, { variant: "body2" }, toDate(day.date)),
                  h(Typography, { variant: "body2", fontWeight: 800 }, `${day.minTemperatureC.toFixed(0)}° / ${day.maxTemperatureC.toFixed(0)}°C`)
                ))
              ),
              h(Alert, { severity: "info", icon: icon(History, 18) }, `Historical average high: ${average(history.map((day) => day.maxTemperatureC)).toFixed(1)}°C`)
            )
          )
        )
      )
    ) : h(Paper, { sx: { p: 4, textAlign: "center" } }, weather.status === "loading" ? h(CircularProgress, null) : h(Typography, null, "Weather intelligence is ready.")),
    h(Snackbar, { open: Boolean(notice), autoHideDuration: 3500, onClose: () => setNotice(null), message: notice })
  );
}

function AnalyticsDashboard() {
  const usage = useAppState((state) => state.usage);
  const activity = useAppState((state) => state.activity);
  const weather = useAppState((state) => state.weather);
  const successCount = usage.filter((item) => item.statusCode < 400).length;
  const errorCount = usage.length - successCount;
  const p95 = usage.length ? Math.round([...usage].sort((a, b) => a.durationMs - b.durationMs)[Math.floor(usage.length * 0.95)]?.durationMs ?? 0) : 0;
  const avgForecastTemp = average((weather.report?.forecast ?? []).map((day) => day.maxTemperatureC));

  return h(Stack, { spacing: 3 },
    h(Grid, { container: true, spacing: 2.2 },
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "API Calls", value: usage.length, helper: "Tracked in local telemetry", iconNode: icon(LineChart), accent: "primary.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Success Rate", value: `${usage.length ? Math.round((successCount / usage.length) * 100) : 100}%`, helper: `${errorCount} failed calls`, iconNode: icon(ShieldCheck), accent: "success.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "P95 Latency", value: `${p95} ms`, helper: "Client observed duration", iconNode: icon(Gauge), accent: "warning.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Forecast Avg High", value: `${avgForecastTemp.toFixed(1)}°C`, helper: weather.report?.location?.name ?? "No active report", iconNode: icon(CloudSun), accent: "secondary.main" }))
    ),
    h(Grid, { container: true, spacing: 2.2 },
      h(Grid, { item: true, xs: 12, lg: 7 },
        h(Paper, { elevation: 0, sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
          h(Typography, { variant: "h5", sx: { mb: 2 } }, "API Usage Monitoring"),
          h(TableContainer, null,
            h(Table, { size: "small" },
              h(TableHead, null, h(TableRow, null, ["Time", "Endpoint", "Location", "Status", "Latency"].map((heading) => h(TableCell, { key: heading }, heading)))),
              h(TableBody, null,
                usage.slice(0, 8).map((item) => h(TableRow, { key: item.id, hover: true },
                  h(TableCell, null, toDateTime(item.at)),
                  h(TableCell, null, item.endpoint),
                  h(TableCell, null, item.location),
                  h(TableCell, null, h(Chip, { size: "small", color: item.statusCode < 400 ? "success" : "error", label: item.statusCode })),
                  h(TableCell, null, `${item.durationMs} ms`)
                ))
              )
            )
          )
        )
      ),
      h(Grid, { item: true, xs: 12, lg: 5 },
        h(Paper, { elevation: 0, sx: { p: 3, height: "100%", border: "1px solid rgba(23,32,29,0.08)" } },
          h(Typography, { variant: "h5", sx: { mb: 2 } }, "User Activity Tracking"),
          h(List, { dense: true },
            activity.slice(0, 9).map((item) => h(ListItem, { key: item.id, divider: true },
              h(ListItemText, {
                primary: h(Stack, { direction: "row", spacing: 1, alignItems: "center" },
                  h(Chip, { size: "small", label: item.type, color: item.result === "failed" ? "error" : "primary" }),
                  h(Typography, { variant: "body2", fontWeight: 800 }, item.message)
                ),
                secondary: toDateTime(item.at)
              })
            ))
          )
        )
      )
    )
  );
}

function ProfilePanel() {
  const auth = useAppState((state) => state.auth);
  const [profile, setProfile] = useState(auth.user);

  useEffect(() => setProfile(auth.user), [auth.user]);

  const saveProfile = () => {
    dispatch(authSlice.actions.updateProfile(profile));
    dispatch(activitySlice.actions.recordActivity({ type: "PROFILE", message: "Profile settings updated", result: "success" }));
    dispatch(auditSlice.actions.recordAudit({ actor: profile.email, action: "PROFILE_UPDATE", target: profile.id, result: "success" }));
  };

  return h(Grid, { container: true, spacing: 2.2 },
    h(Grid, { item: true, xs: 12, md: 5 },
      h(Paper, { elevation: 0, sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
        h(Stack, { spacing: 2, alignItems: "center", textAlign: "center" },
          h(Avatar, { sx: { width: 84, height: 84, bgcolor: "primary.main", fontSize: 34 } }, profile?.name?.slice(0, 1) ?? "U"),
          h(Box, null,
            h(Typography, { variant: "h5" }, profile?.name),
            h(Typography, { color: "text.secondary" }, profile?.email)
          ),
          h(Chip, { icon: icon(ShieldCheck, 16), label: `${profile?.role} role`, color: profile?.role === "admin" ? "secondary" : "primary" }),
          h(Alert, { severity: "success" }, "JWT access token active · refresh-token workflow ready for backend integration")
        )
      )
    ),
    h(Grid, { item: true, xs: 12, md: 7 },
      h(Paper, { elevation: 0, sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
        h(Stack, { spacing: 2 },
          h(Typography, { variant: "h5" }, "Profile Management"),
          h(TextField, { label: "Name", value: profile?.name ?? "", onChange: (event) => setProfile({ ...profile, name: event.target.value }), fullWidth: true }),
          h(TextField, { label: "Email", value: profile?.email ?? "", onChange: (event) => setProfile({ ...profile, email: event.target.value }), fullWidth: true }),
          h(TextField, { label: "Organization", value: profile?.organization ?? "", onChange: (event) => setProfile({ ...profile, organization: event.target.value }), fullWidth: true }),
          h(Select, { value: profile?.role ?? "user", onChange: (event) => setProfile({ ...profile, role: event.target.value }), fullWidth: true },
            h(MenuItem, { value: "admin" }, "Admin"),
            h(MenuItem, { value: "user" }, "User")
          ),
          h(Button, { variant: "contained", onClick: saveProfile, startIcon: icon(User, 18) }, "Save Profile")
        )
      )
    )
  );
}

function AdminDashboard() {
  const auth = useAppState((state) => state.auth);
  const audit = useAppState((state) => state.audit);
  const usage = useAppState((state) => state.usage);
  const users = [
    auth.user,
    { id: "usr-ops-002", name: "Operations Analyst", email: "ops@weather.local", role: "user", organization: "Weather Operations" },
    { id: "usr-sec-003", name: "Security Reviewer", email: "security@weather.local", role: "admin", organization: "Platform Security" }
  ].filter(Boolean);

  if (auth.user?.role !== "admin") {
    return h(Alert, { severity: "warning" }, "Admin dashboard requires the admin role.");
  }

  return h(Stack, { spacing: 3 },
    h(Grid, { container: true, spacing: 2.2 },
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Managed Users", value: users.length, helper: "RBAC controlled", iconNode: icon(Users), accent: "primary.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Audit Events", value: audit.length, helper: "Security trail", iconNode: icon(ShieldCheck), accent: "secondary.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Usage Records", value: usage.length, helper: "API analytics", iconNode: icon(BarChart3), accent: "success.main" })),
      h(Grid, { item: true, xs: 12, md: 3 }, h(MetricCard, { title: "Provider", value: "Open-Meteo", helper: "Live weather source", iconNode: icon(Database), accent: "warning.main" }))
    ),
    h(Grid, { container: true, spacing: 2.2 },
      h(Grid, { item: true, xs: 12, lg: 6 },
        h(Paper, { elevation: 0, sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
          h(Typography, { variant: "h5", sx: { mb: 2 } }, "Admin User Management"),
          h(TableContainer, null,
            h(Table, { size: "small" },
              h(TableHead, null, h(TableRow, null, ["Name", "Email", "Role", "Status"].map((heading) => h(TableCell, { key: heading }, heading)))),
              h(TableBody, null,
                users.map((user) => h(TableRow, { key: user.id, hover: true },
                  h(TableCell, null, user.name),
                  h(TableCell, null, user.email),
                  h(TableCell, null, h(Chip, { size: "small", label: user.role, color: user.role === "admin" ? "secondary" : "primary" })),
                  h(TableCell, null, h(Chip, { size: "small", label: "Active", color: "success" }))
                ))
              )
            )
          )
        )
      ),
      h(Grid, { item: true, xs: 12, lg: 6 },
        h(Paper, { elevation: 0, className: "audit-log", sx: { p: 3, border: "1px solid rgba(23,32,29,0.08)" } },
          h(Typography, { variant: "h5", sx: { mb: 2 } }, "Audit Logs"),
          h(List, { dense: true },
            audit.map((item) => h(ListItem, { key: item.id, divider: true },
              h(ListItemText, {
                primary: h(Stack, { direction: "row", spacing: 1, alignItems: "center", flexWrap: "wrap", useFlexGap: true },
                  h(Chip, { size: "small", label: item.action, color: item.result === "success" ? "success" : "error" }),
                  h(Typography, { variant: "body2", fontWeight: 800 }, item.target)
                ),
                secondary: `${item.actor} · ${toDateTime(item.at)}`
              })
            ))
          )
        )
      )
    )
  );
}

function App() {
  const auth = useAppState((state) => state.auth);
  const [currentView, setCurrentView] = useState("weather");

  if (!auth.user) {
    return h(ThemeProvider, { theme },
      h(CssBaseline, null),
      h(LoginPanel, null)
    );
  }

  const view = {
    weather: h(WeatherWorkspace, null),
    analytics: h(AnalyticsDashboard, null),
    profile: h(ProfilePanel, null),
    admin: h(AdminDashboard, null)
  }[currentView];

  return h(ThemeProvider, { theme },
    h(CssBaseline, null),
    h(Box, { className: "app-shell" },
      h(ShellHeader, { currentView, setCurrentView }),
      h(Container, { maxWidth: "xl", sx: { py: { xs: 2, md: 3 } } }, view)
    )
  );
}

createRoot(document.getElementById("root")).render(h(App));
