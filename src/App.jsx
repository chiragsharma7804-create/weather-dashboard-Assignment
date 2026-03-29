import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { WeatherProvider } from './context/WeatherContext';
import CurrentForecast from './pages/CurrentForecast';
import HistoricalAnalysis from './pages/HistoricalAnalysis';
import './App.css';

const NavBar = () => {
  const location = useLocation();
  
  return (
    <nav className="navbar">
      <div className="nav-container">
        <h1 className="logo">🌤️ WeatherDash</h1>
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Current & Hourly
          </Link>
          <Link 
            to="/historical" 
            className={`nav-link ${location.pathname === '/historical' ? 'active' : ''}`}
          >
            Historical Analysis
          </Link>
        </div>
      </div>
    </nav>
  );
};

const App = () => {
  return (
    <WeatherProvider>
      <Router>
        <div className="app">
          <NavBar />
          <main className="main-content">
            <React.Suspense fallback={<div className="loading">Loading page...</div>}>
              <Routes>
                <Route path="/" element={<CurrentForecast />} />
                <Route path="/historical" element={<HistoricalAnalysis />} />
              </Routes>
            </React.Suspense>
          </main>
        </div>
      </Router>
    </WeatherProvider>
  );
};

export default App;
