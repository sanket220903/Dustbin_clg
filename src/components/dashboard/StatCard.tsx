import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'gradient' | 'warning' | 'critical';
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'gradient':
        return 'dashboard-card-gradient';
      case 'warning':
        return 'dashboard-card border-status-yellow/30 bg-status-yellow/5';
      case 'critical':
        return 'dashboard-card border-status-red/30 bg-status-red/5';
      default:
        return 'dashboard-card';
    }
  };

  const getIconClasses = () => {
    switch (variant) {
      case 'gradient':
        return 'bg-white/20 text-white';
      case 'warning':
        return 'bg-status-yellow/20 text-status-yellow';
      case 'critical':
        return 'bg-status-red/20 text-status-red';
      default:
        return 'bg-primary/10 text-primary';
    }
  };

  return (
    <div className={cn(getVariantClasses(), 'animate-fade-in', className)}>
      <div className="flex items-start justify-between">
        <div className={cn('stat-card-icon', getIconClasses())}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <span className={cn('text-sm font-medium', trend.isPositive ? 'text-status-green' : 'text-status-red')}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className={cn('stat-card-value', variant === 'gradient' ? 'text-white' : '')}>
          {value}
        </p>
        <p className={cn('stat-card-label mt-1', variant === 'gradient' ? 'text-white/80' : '')}>
          {title}
        </p>
        {subtitle && (
          <p className={cn('text-xs mt-1', variant === 'gradient' ? 'text-white/60' : 'text-muted-foreground')}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
