import React from 'react';
import { cn } from '@/lib/utils';
import { getFillLevelStatus } from '@/types/waste';

interface CircularGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}

const CircularGauge: React.FC<CircularGaugeProps> = ({
  value,
  size = 120,
  strokeWidth = 10,
  showLabel = true,
  className,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  const status = getFillLevelStatus(value);

  const getFillClass = () => {
    switch (status) {
      case 'green':
        return 'gauge-fill-green';
      case 'yellow':
        return 'gauge-fill-yellow';
      case 'red':
        return 'gauge-fill-red';
    }
  };

  return (
    <div className={cn('gauge-container', className)} style={{ width: size, height: size }}>
      <svg className="gauge-circle" width={size} height={size}>
        <circle
          className="gauge-background"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className={cn('gauge-fill', getFillClass())}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('text-2xl font-bold', {
            'fill-level-green': status === 'green',
            'fill-level-yellow': status === 'yellow',
            'fill-level-red': status === 'red',
          })}>
            {value}%
          </span>
          <span className="text-xs text-muted-foreground">Fill Level</span>
        </div>
      )}
    </div>
  );
};

export default CircularGauge;
