// src/pages/CurrentForecast.jsx
import React, { useMemo, useState } from 'react';
import { useWeather } from '../context/WeatherContext';
import WeatherCard from '../components/WeatherCard';
import ForecastChart from '../components/ForecastChart';
import { 
  Thermometer,
  ThermometerSnowflake,
  ThermometerSun,
  Droplets, 
  CloudRain, 
  Sun, 
  Wind,
  Activity,
  Sunrise,
  Sunset,
  AlertTriangle
} from 'lucide-react';

const CurrentForecast = () => {
  const { forecast, airQuality, loading, error, location } = useWeather();
  const [tempUnit, setTempUnit] = useState('C');

  // Helper to convert C to F
  const convertTemp = (celsius) => {
    if (celsius == null) return 'N/A';
    if (tempUnit === 'C') return celsius;
    return (celsius * 1.8 + 32).toFixed(1);
  };

  // Transform hourly data for chart
  const chartData = useMemo(() => {
    if (!forecast || !forecast.hourly) return [];
    
    return forecast.hourly.time.map((time, index) => {
      const date = new Date(time);
      const timeStr = `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()}, ${date.getHours().toString().padStart(2, '0')}:00`;
      
      const tempC = forecast.hourly.temperature_2m[index];
      const temp = tempUnit === 'C' ? tempC : Number((tempC * 1.8 + 32).toFixed(1));

      return {
        time: timeStr,
        fullTime: time,
        temp,
        humidity: forecast.hourly.relativehumidity_2m[index],
        precipitation: forecast.hourly.precipitation[index],
        windSpeed: forecast.hourly.windspeed_10m[index],
        visibility: forecast.hourly.visibility[index] ? forecast.hourly.visibility[index] / 1000 : 0, // Convert meters to km
        pm10: airQuality?.hourly?.pm10?.[index] || null,
        pm25: airQuality?.hourly?.pm2_5?.[index] || null,
      };
    }).slice(0, 48);
  }, [forecast, airQuality, tempUnit]);

  if (loading) return <div className="loading">Loading Weather Data...</div>;
  if (error) return <div className="error">Error loading weather: {error.message}</div>;
  if (!forecast || !location) return <div className="loading">Waiting for geolocation...</div>;

  const current = forecast.current_weather;
  const daily = forecast.daily;
  
  // Format times safely
  const formatTime = (isoString) => isoString 
    ? new Date(isoString).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    : 'N/A';

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>Temperature</h2>
        <div style={{ display: 'flex', background: '#ecf0f1', borderRadius: '8px', overflow: 'hidden' }}>
          <button 
            style={{ padding: '0.4rem 1rem', border: 'none', background: tempUnit === 'C' ? '#3498db' : 'transparent', color: tempUnit === 'C' ? 'white' : '#7f8c8d', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => setTempUnit('C')}
          >
            °C
          </button>
          <button 
            style={{ padding: '0.4rem 1rem', border: 'none', background: tempUnit === 'F' ? '#3498db' : 'transparent', color: tempUnit === 'F' ? 'white' : '#7f8c8d', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => setTempUnit('F')}
          >
            °F
          </button>
        </div>
      </div>
      <div className="grid-cards">
        <WeatherCard icon={Thermometer} label="Current Temp" value={convertTemp(current?.temperature)} unit={`°${tempUnit}`} />
        <WeatherCard icon={ThermometerSun} label="Max Temp" value={convertTemp(daily?.temperature_2m_max?.[0])} unit={`°${tempUnit}`} />
        <WeatherCard icon={ThermometerSnowflake} label="Min Temp" value={convertTemp(daily?.temperature_2m_min?.[0])} unit={`°${tempUnit}`} />
      </div>

      <h2>Atmospheric Conditions</h2>
      <div className="grid-cards">
        <WeatherCard icon={CloudRain} label="Precipitation" value={current?.precipitation ?? forecast.hourly?.precipitation?.[0] ?? 0} unit="mm" />
        <WeatherCard icon={Droplets} label="Relative Humidity" value={forecast.hourly?.relativehumidity_2m?.[0]} unit="%" />
        <WeatherCard icon={Sun} label="UV Index Max" value={daily?.uv_index_max?.[0]} />
      </div>

      <h2>Sun Cycle</h2>
      <div className="grid-cards">
        <WeatherCard icon={Sunrise} label="Sunrise" value={formatTime(daily?.sunrise?.[0])} />
        <WeatherCard icon={Sunset} label="Sunset" value={formatTime(daily?.sunset?.[0])} />
      </div>

      <h2>Wind & Precip Probability</h2>
      <div className="grid-cards">
        <WeatherCard icon={Wind} label="Max Wind Speed" value={daily?.windspeed_10m_max?.[0]} unit="km/h" />
        <WeatherCard icon={AlertTriangle} label="Precip Prob Max" value={daily?.precipitation_probability_max?.[0]} unit="%" />
      </div>

      <h2>Air Quality Metrics</h2>
      <div className="grid-cards">
        <WeatherCard icon={Activity} label="AQI (European)" value={airQuality?.hourly?.european_aqi?.[0] || 'N/A'} />
        <WeatherCard icon={Activity} label="PM 10" value={airQuality?.hourly?.pm10?.[0] || 'N/A'} unit="μg/m³" />
        <WeatherCard icon={Activity} label="PM 2.5" value={airQuality?.hourly?.pm2_5?.[0] || 'N/A'} unit="μg/m³" />
        <WeatherCard icon={Activity} label="Carbon Monoxide (CO)" value={airQuality?.hourly?.carbon_monoxide?.[0] || 'N/A'} unit="μg/m³" />
        <WeatherCard icon={Activity} label="Nitrogen Dioxide (NO2)" value={airQuality?.hourly?.nitrogen_dioxide?.[0] || 'N/A'} unit="μg/m³" />
        <WeatherCard icon={Activity} label="Sulphur Dioxide (SO2)" value={airQuality?.hourly?.sulphur_dioxide?.[0] || 'N/A'} unit="μg/m³" />
        <WeatherCard icon={Activity} label="Carbon Dioxide (CO2)" value="N/A *" unit="Not actively monitored" />
      </div>
      <p style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: '2rem' }}>
        * CO2 is a globally mixed greenhouse gas and generally not provided in localized hourly air quality API feeds.
      </p>

      <div className="charts-section">
        <h2>Hourly Data Visualizations</h2>
        
        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[{ key: 'temp', color: '#e74c3c', name: `Temperature (°${tempUnit})` }]} 
          title={`Temperature Trend (°${tempUnit})`}
        />
        
        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[{ key: 'humidity', color: '#3498db', name: 'Relative Humidity (%)' }]} 
          title="Relative Humidity Trend (%)"
        />

        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[{ key: 'precipitation', color: '#2ecc71', name: 'Precipitation (mm)' }]} 
          title="Precipitation Trend (mm)"
        />

        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[{ key: 'visibility', color: '#f1c40f', name: 'Visibility (km)' }]} 
          title="Visibility Trend (km)"
        />

        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[{ key: 'windSpeed', color: '#9b59b6', name: 'Wind Speed (kh/h)' }]} 
          title="Wind Speed Trend (10m) (km/h)"
        />
        
        <ForecastChart 
          data={chartData} 
          xKey="time" 
          lines={[
            { key: 'pm10', color: '#34495e', name: 'PM10 (μg/m³)' },
            { key: 'pm25', color: '#e67e22', name: 'PM2.5 (μg/m³)' }
          ]} 
          title="Combined Air Quality Trend (PM10 & PM2.5)"
        />
      </div>
    </div>
  );
};

export default CurrentForecast;
