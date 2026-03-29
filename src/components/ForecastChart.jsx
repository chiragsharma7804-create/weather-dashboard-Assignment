// src/components/ForecastChart.jsx
import React from 'react';
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

/**
 * Reusable Chart component that supports horizontal scrolling and zoom via Brush.
 * Props:
 *   data: array of objects
 *   xKey: string key for x-axis
 *   lines: array of objects { key, color, name }
 */
const ForecastChart = React.memo(({ data, xKey, lines, title }) => {
  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer>
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#666' }} minTickGap={30} />
            <YAxis tick={{ fontSize: 12, fill: '#666' }} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
            />
            <Legend verticalAlign="top" height={36} />
            {lines.map((l, i) => {
              if (l.type === 'bar') {
                return <Bar key={i} dataKey={l.key} fill={l.color} name={l.name || l.key} />;
              }
              return (
                <Line
                  key={i}
                  type="monotone"
                  dataKey={l.key}
                  stroke={l.color}
                  name={l.name || l.key}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              );
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

export default ForecastChart;
