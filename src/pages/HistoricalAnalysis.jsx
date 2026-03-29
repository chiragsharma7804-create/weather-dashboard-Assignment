// src/pages/HistoricalAnalysis.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { useWeather } from '../context/WeatherContext';
import HistoricalFilter from '../components/HistoricalFilter';
import ForecastChart from '../components/ForecastChart';
import { fetchHistorical, fetchAirQuality } from '../api/openMeteo';

const HistoricalAnalysis = () => {
  const { location, error: contextError } = useWeather();
  const [historicalData, setHistoricalData] = useState(null);
  const [historicalAqData, setHistoricalAqData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initial load: last 7 days
  useEffect(() => {
    if (!location) return;
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);
    
    handleFilter(lastWeek.toISOString().split('T')[0], today.toISOString().split('T')[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const handleFilter = async (start_date, end_date) => {
    if (!location) return;
    try {
      setLoading(true);
      setError(null);
      
      const [histData, aqData] = await Promise.all([
        fetchHistorical({
          latitude: location.latitude,
          longitude: location.longitude,
          start_date,
          end_date
        }),
        fetchAirQuality({
          latitude: location.latitude,
          longitude: location.longitude,
          start_date,
          end_date,
          hourly: ["pm10", "pm2_5"]
        }).catch(() => null) // Air Quality might not be available for all historical ranges
      ]);
      
      setHistoricalData(histData);
      setHistoricalAqData(aqData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (!historicalData || !historicalData.daily) return [];
    
    return historicalData.daily.time.map((time, index) => {
      // Format Date
      const dateDate = new Date(time);
      const timeStr = `${dateDate.toLocaleString('default', { month: 'short' })} ${dateDate.getDate()}, ${dateDate.getFullYear()}`;
      
      // Calculate IST Sunrise/Sunset (IST is UTC +5:30)
      // Note: Open-Meteo returns ISO strings in UTC by default.
      const sunriseStr = historicalData.daily.sunrise?.[index];
      const sunsetStr = historicalData.daily.sunset?.[index];
      let sunriseHour = null;
      let sunsetHour = null;
      
      if (sunriseStr && sunsetStr) {
        const srDate = new Date(sunriseStr);
        const ssDate = new Date(sunsetStr);
        // Apply IST offset
        const srIST = new Date(srDate.getTime() + (5.5 * 60 * 60 * 1000));
        const ssIST = new Date(ssDate.getTime() + (5.5 * 60 * 60 * 1000));
        
        sunriseHour = Number((srIST.getUTCHours() + (srIST.getUTCMinutes() / 60)).toFixed(2));
        sunsetHour = Number((ssIST.getUTCHours() + (ssIST.getUTCMinutes() / 60)).toFixed(2));
      }

      // Calculate daily average AQI from hourly array
      let pm10Daily = null;
      let pm25Daily = null;
      
      if (historicalAqData && historicalAqData.hourly) {
        // Find hourly values for this specific day index (24 hours per day)
        const startIndex = index * 24;
        const endIndex = startIndex + 24;
        
        const pm10Slice = historicalAqData.hourly.pm10?.slice(startIndex, endIndex).filter(v => v !== null) || [];
        const pm25Slice = historicalAqData.hourly.pm2_5?.slice(startIndex, endIndex).filter(v => v !== null) || [];
        
        if (pm10Slice.length > 0) {
          pm10Daily = Number((pm10Slice.reduce((a, b) => a + b, 0) / pm10Slice.length).toFixed(1));
        }
        if (pm25Slice.length > 0) {
          pm25Daily = Number((pm25Slice.reduce((a, b) => a + b, 0) / pm25Slice.length).toFixed(1));
        }
      }

      return {
        time: timeStr,
        tempMax: historicalData.daily.temperature_2m_max[index],
        tempMin: historicalData.daily.temperature_2m_min[index],
        tempMean: historicalData.daily.temperature_2m_mean[index],
        precipitation: historicalData.daily.precipitation_sum[index],
        windMax: historicalData.daily.windspeed_10m_max[index],
        windDir: historicalData.daily.winddirection_10m_dominant?.[index],
        sunriseHour,
        sunsetHour,
        pm10: pm10Daily,
        pm25: pm25Daily
      };
    });
  }, [historicalData, historicalAqData]);

  if (contextError) return <div className="error">Location Error: {contextError.message}</div>;
  if (!location) return <div className="loading">Waiting for geolocation...</div>;

  return (
    <div className="container">
      <h2>Historical Weather Analysis</h2>
      <HistoricalFilter onFilter={handleFilter} maxRangeYears={2} />
      
      {loading && <div className="loading">Fetching historical data...</div>}
      {error && <div className="error">Error: {error}</div>}
      
      {!loading && !error && historicalData && chartData.length > 0 && (
        <div className="charts-section">
          
          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'tempMax', color: '#e74c3c', name: 'Max Temp (°C)', type: 'line' },
              { key: 'tempMean', color: '#f39c12', name: 'Mean Temp (°C)', type: 'line' },
              { key: 'tempMin', color: '#3498db', name: 'Min Temp (°C)', type: 'line' }
            ]} 
            title="Temperature Trends (Max/Mean/Min)"
          />

          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'sunriseHour', color: '#f1c40f', name: 'Sunrise (IST Hours)', type: 'line' },
              { key: 'sunsetHour', color: '#e67e22', name: 'Sunset (IST Hours)', type: 'line' }
            ]} 
            title="Sun Cycle Times (IST 24-hr format)"
          />
          
          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'precipitation', color: '#2ecc71', name: 'Precipitation (mm)', type: 'bar' }
            ]} 
            title="Daily Precipitation Total"
          />

          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'windMax', color: '#9b59b6', name: 'Max Wind Speed (km/h)', type: 'line' }
            ]} 
            title="Max Wind Speed Trend"
          />

          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'windDir', color: '#34495e', name: 'Dominant Direction (°)', type: 'bar' }
            ]} 
            title="Dominant Wind Direction (Degrees 0-360)"
          />

          <ForecastChart 
            data={chartData} 
            xKey="time" 
            lines={[
              { key: 'pm10', color: '#8e44ad', name: 'PM10 (Mean μg/m³)', type: 'line' },
              { key: 'pm25', color: '#d35400', name: 'PM2.5 (Mean μg/m³)', type: 'line' }
            ]} 
            title="Air Quality Daily Averages (PM10 & PM2.5)"
          />
        </div>
      )}
    </div>
  );
};

export default HistoricalAnalysis;
