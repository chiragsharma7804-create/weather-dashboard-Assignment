// src/api/openMeteo.js
// Centralised API utility for Open-Meteo endpoints

const BASE_URL = "https://api.open-meteo.com/v1";

/**
 * Build query string from params object
 */
function buildQuery(params) {
  return Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}

/** Fetch current and hourly forecast */
export async function fetchForecast({ 
  latitude, 
  longitude, 
  hourly = ["temperature_2m", "relativehumidity_2m", "precipitation", "visibility", "windspeed_10m"], 
  daily = ["temperature_2m_max", "temperature_2m_min", "sunrise", "sunset", "uv_index_max", "precipitation_probability_max", "windspeed_10m_max"],
  current = ["temperature_2m", "relativehumidity_2m", "precipitation", "uv_index", "windspeed_10m", "weathercode"], 
  timezone = "auto" 
}) {
  const params = {
    latitude,
    longitude,
    hourly: hourly.join(","),
    daily: daily.join(","),
    current_weather: true,
    timezone,
  };
  const url = `${BASE_URL}/forecast?${buildQuery(params)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch forecast");
  const data = await res.json();
  return data;
}

/** Fetch air quality data */
export async function fetchAirQuality({ latitude, longitude, start_date, end_date, hourly = ["european_aqi", "pm10", "pm2_5", "carbon_monoxide", "nitrogen_dioxide", "sulphur_dioxide", "ozone"], timezone = "auto" }) {
  const params = {
    latitude,
    longitude,
    hourly: hourly.join(","),
    timezone,
  };
  if (start_date && end_date) {
    params.start_date = start_date;
    params.end_date = end_date;
  }
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${buildQuery(params)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch air quality");
  const data = await res.json();
  return data;
}

/** Fetch historical data for a date range */
export async function fetchHistorical({ latitude, longitude, start_date, end_date, daily = ["temperature_2m_max", "temperature_2m_min", "temperature_2m_mean", "precipitation_sum", "windspeed_10m_max", "winddirection_10m_dominant", "sunrise", "sunset"], timezone = "auto" }) {
  const params = {
    latitude,
    longitude,
    start_date,
    end_date,
    daily: daily.join(","),
    timezone,
  };
  const url = `https://archive-api.open-meteo.com/v1/archive?${buildQuery(params)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch historical data");
  const data = await res.json();
  return data;
}
