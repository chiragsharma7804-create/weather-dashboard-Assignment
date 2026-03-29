# 🌦️ Weather Dashboard

This is a modern, responsive Weather Dashboard built to give you a clean and detailed view of the weather, right from your current location. No bloat, no ads—just the data you need, visualized beautifully with interactive charts.

## 🚀 What it does

- **Instant Geolocation:** As soon as you open the app, it asks for your location to give you immediate, local results.
- **Detailed Forecasts:** Beyond just temperature, you get a full breakdown of humidity, wind speed, UV index, and air quality (AQI, PM10, PM2.5).
- **Celsius/Fahrenheit Toggle:** Switch between units with a single click across the entire dashboard.
- **Hourly Trends:** See how the next 48 hours look with dedicated line charts for temperature, rain, visibility, and more.
- **Historical Deep Dive:** Want to see how last year's summer compared to this one? You can pick any date range (up to 2 years back) and analyze the trends.
- **Mobile First:** Designed to look and work perfectly whether you're on a massive desktop monitor or a small smartphone screen.

## 🛠️ Tech I used

- **React 19 & Vite:** For a super fast and modern development experience.
- **Recharts:** To build those smooth, interactive line and bar graphs.
- **Lucide-React:** For the clean, consistent iconography.
- **Open-Meteo API:** The engine under the hood, providing free and accurate weather/air-quality data.
- **Custom CSS:** No heavy frameworks here—just clean, custom-written CSS for maximum control and performance.

## 📂 Project Walkthrough

- `src/api/`: All the logic for fetching data from Open-Meteo.
- `src/components/`: Reusable UI pieces like `WeatherCard` and the `ForecastChart`.
- `src/context/`: Global state management so your location and weather data stay in sync across pages.
- `src/pages/`: The main views for "Current/Hourly" and "Historical Analysis".


## 🚀 Getting Started

To get a local copy up and running, follow these simple steps:

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/weather-dashboard.git
```

### 2. Navigate to the project directory
```bash
cd weather-dashboard
```

### 3. Install dependencies
```bash
npm install
```

### 4. Start the development server
```bash
npm run dev
```

The app will be running at `http://localhost:5173`.

project link:-https://stirring-salamander-6c9da1.netlify.app/

