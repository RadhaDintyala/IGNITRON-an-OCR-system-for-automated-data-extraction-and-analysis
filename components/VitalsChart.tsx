import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { AnalysisResult } from '../types';

interface VitalsChartProps {
  currentData: AnalysisResult;
}

// Generate some mock historical data based on the current data to simulate a trend
const generateHistory = (current: AnalysisResult) => {
  const data = [];
  const dates = ['3 months ago', '2 months ago', '1 month ago'];
  
  // Create a slight trend leading up to current
  const sysBase = current.vitals.systolicBP;
  const diaBase = current.vitals.diastolicBP;
  
  // Simulate a deteriorating condition or improvement based on risk
  const trendFactor = current.riskLevel === 'High' ? -5 : 2; 

  dates.forEach((date, i) => {
    const variance = (i + 1) * trendFactor;
    data.push({
      name: date,
      systolic: Math.max(90, sysBase - 15 + variance + Math.random() * 5),
      diastolic: Math.max(60, diaBase - 10 + variance + Math.random() * 5),
    });
  });

  // Add current
  data.push({
    name: 'Today',
    systolic: current.vitals.systolicBP,
    diastolic: current.vitals.diastolicBP,
  });

  return data;
};

const VitalsChart: React.FC<VitalsChartProps> = ({ currentData }) => {
  const data = React.useMemo(() => generateHistory(currentData), [currentData]);

  return (
    <div className="h-64 w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">Blood Pressure Trend</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="systolic" 
            stroke="#ef4444" 
            strokeWidth={3} 
            dot={{ r: 4, strokeWidth: 2 }} 
            activeDot={{ r: 6 }}
            name="Systolic (mmHg)"
          />
          <Line 
            type="monotone" 
            dataKey="diastolic" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            dot={{ r: 4, strokeWidth: 2 }} 
            activeDot={{ r: 6 }} 
            name="Diastolic (mmHg)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VitalsChart;