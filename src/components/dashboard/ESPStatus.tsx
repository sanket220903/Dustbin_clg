import React from 'react';
import { cn } from '@/lib/utils';
import { Wifi, WifiOff } from 'lucide-react';

interface ESPStatusProps {
  espId: string;
  status: 'online' | 'offline';
  className?: string;
}

const ESPStatus: React.FC<ESPStatusProps> = ({ espId, status, className }) => {
  const isOnline = status === 'online';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className={cn('flex items-center gap-2 rounded-lg border px-3 py-2', {
        'border-status-green/30 bg-status-green/5': isOnline,
        'border-status-red/30 bg-status-red/5': !isOnline,
      })}>
        {isOnline ? (
          <Wifi className="h-4 w-4 text-status-green" />
        ) : (
          <WifiOff className="h-4 w-4 text-status-red" />
        )}
        <span className="text-sm font-mono text-muted-foreground">{espId}</span>
        <span className={cn('status-indicator h-2 w-2', isOnline ? 'status-online' : 'status-offline')} />
      </div>
      <span className={cn('text-xs font-medium', isOnline ? 'text-status-green' : 'text-status-red')}>
        {isOnline ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
};

export default ESPStatus;
