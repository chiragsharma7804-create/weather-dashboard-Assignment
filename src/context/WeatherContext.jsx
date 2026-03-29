// src/context/WeatherContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { fetchForecast, fetchAirQuality } from "../api/openMeteo";

const WeatherContext = createContext(null);

export const WeatherProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async (lat, lon) => {
    try {
      setLoading(true);
      const [forecastData, airData] = await Promise.all([
        fetchForecast({ latitude: lat, longitude: lon }),
        fetchAirQuality({ latitude: lat, longitude: lon })
      ]);
      setForecast(forecastData);
      setAirQuality(airData);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get geolocation on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setError(new Error("Geolocation not supported"));
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ latitude, longitude });
        loadData(latitude, longitude);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
  }, [loadData]);

  const value = {
    location,
    forecast,
    airQuality,
    loading,
    error,
    refresh: () => {
      if (location) loadData(location.latitude, location.longitude);
    }
  };

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
};
