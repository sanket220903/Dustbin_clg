import React from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, AlertCircle, X } from 'lucide-react';

interface AlertBannerProps {
  type: 'warning' | 'critical';
  message: string;
  count?: number;
  onDismiss?: () => void;
  className?: string;
}

const AlertBanner: React.FC<AlertBannerProps> = ({
  type,
  message,
  count,
  onDismiss,
  className,
}) => {
  const Icon = type === 'critical' ? AlertCircle : AlertTriangle;

  return (
    <div
      className={cn(
        'alert-banner',
        type === 'critical' ? 'alert-banner-critical' : 'alert-banner-warning',
        'animate-slide-up',
        className
      )}
    >
      <Icon className="h-5 w-5 flex-shrink-0" />
      <div className="flex-1">
        <p className="font-medium">{message}</p>
        {count !== undefined && (
          <p className="text-sm opacity-80">
            {count} dustbin{count !== 1 ? 's' : ''} require{count === 1 ? 's' : ''} attention
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
