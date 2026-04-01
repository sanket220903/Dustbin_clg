import React from 'react';
import { Floor } from '@/types/waste';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface WasteChartsProps {
  floors: Floor[];
}

const COLORS = {
  green: 'hsl(142, 71%, 45%)',
  yellow: 'hsl(45, 93%, 47%)',
  red: 'hsl(0, 84%, 60%)',
};

const WasteCharts: React.FC<WasteChartsProps> = ({ floors }) => {
  // Calculate distribution by status
  const allDustbins = floors.flatMap(f => f.dustbins);
  const distribution = [
    {
      name: 'Normal (0-50%)',
      value: allDustbins.filter(d => d.level <= 50).length,
      color: COLORS.green,
    },
    {
      name: 'Moderate (51-80%)',
      value: allDustbins.filter(d => d.level > 50 && d.level <= 80).length,
      color: COLORS.yellow,
    },
    {
      name: 'Critical (81-100%)',
      value: allDustbins.filter(d => d.level > 80).length,
      color: COLORS.red,
    },
  ];

  // Calculate floor-wise average
  const floorData = floors.map(floor => ({
    name: `Floor ${floor.floor_no}`,
    average: Math.round(floor.dustbins.reduce((acc, bin) => acc + bin.level, 0) / floor.dustbins.length),
    dustbins: floor.dustbins.length,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
          <p className="text-sm font-medium">{payload[0].name}</p>
          <p className="text-sm text-muted-foreground">
            {payload[0].value} dustbin{payload[0].value !== 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  const BarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-sm text-muted-foreground">
            Average: {payload[0].value}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Distribution Pie Chart */}
      <div className="dashboard-card">
        <h3 className="text-lg font-semibold mb-4">Waste Level Distribution</h3>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
              >
                {distribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Floor-wise Bar Chart */}
      <div className="dashboard-card">
        <h3 className="text-lg font-semibold mb-4">Floor-wise Average Fill Level</h3>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={floorData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<BarTooltip />} />
              <Bar 
                dataKey="average" 
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default WasteCharts;
