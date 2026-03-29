// src/components/WeatherCard.jsx
import React from "react";
// Assumes lucide-react is installed

const WeatherCard = React.memo(({ icon: Icon, label, value, unit }) => {
  return (
    <div className="weather-card">
      {Icon && (
        <div className="icon-container">
          <Icon size={32} />
        </div>
      )}
      <div className="content">
        <span className="label">{label}</span>
        <span className="value">
          {value} {unit && <span style={{ fontSize: "1rem" }}>{unit}</span>}
        </span>
      </div>
    </div>
  );
});

export default WeatherCard;
