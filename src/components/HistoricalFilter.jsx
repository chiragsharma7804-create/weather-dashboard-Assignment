// src/components/HistoricalFilter.jsx
import React, { useState } from 'react';

const HistoricalFilter = ({ onFilter, maxRangeYears = 2 }) => {
  // Default to last 7 days
  const today = new Date();
  const lastWeek = new Date(today);
  lastWeek.setDate(today.getDate() - 7);
  
  const [startDate, setStartDate] = useState(lastWeek.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
  
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (end < start) {
      setError("End date must be after start date.");
      return;
    }
    
    // Check max years limit
    const twoYearsInMs = maxRangeYears * 365 * 24 * 60 * 60 * 1000;
    if (today - start > twoYearsInMs) {
      setError(`Cannot query data older than ${maxRangeYears} years.`);
      return;
    }
    
    onFilter(startDate, endDate);
  };

  return (
    <div className="historical-filter" style={{ background: '#fff', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: '#666' }}>Start Date</label>
          <input 
            type="date" 
            value={startDate} 
            onChange={e => setStartDate(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} 
            required
            max={today.toISOString().split('T')[0]}
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: '#666' }}>End Date</label>
          <input 
            type="date" 
            value={endDate} 
            onChange={e => setEndDate(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} 
            required
            max={today.toISOString().split('T')[0]}
          />
        </div>
        
        <div style={{ alignSelf: 'flex-end' }}>
          <button 
            type="submit" 
            style={{ 
              padding: '0.6rem 1.2rem', 
              backgroundColor: '#3498db', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              fontWeight: 600
            }}>
            Fetch Data
          </button>
        </div>
      </form>
      {error && <div style={{ color: '#e74c3c', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</div>}
    </div>
  );
};

export default HistoricalFilter;
