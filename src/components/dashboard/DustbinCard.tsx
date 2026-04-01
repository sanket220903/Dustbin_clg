import React from 'react';
import { cn } from '@/lib/utils';
import { Dustbin, getFillLevelStatus, getFillLevelLabel } from '@/types/waste';
import CircularGauge from './CircularGauge';
import { Trash2 } from 'lucide-react';

interface DustbinCardProps extends React.HTMLAttributes<HTMLDivElement> {
  dustbin: Dustbin;
}

const DustbinCard: React.FC<DustbinCardProps> = ({ dustbin, className, ...props }) => {
  const status = getFillLevelStatus(dustbin.level);
  const isCritical = dustbin.level > 80;

  return (
    <div
      className={cn(
        'dustbin-card',
        isCritical && 'dustbin-card-critical',
        'animate-fade-in',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2 w-full">
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', {
          'bg-status-green/10 text-status-green': status === 'green',
          'bg-status-yellow/10 text-status-yellow': status === 'yellow',
          'bg-status-red/10 text-status-red': status === 'red',
        })}>
          <Trash2 className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center text-sm font-medium">
            <span className="truncate">{dustbin.label}</span>
            <span
              style={{
                color: dustbin.isConnected ? 'green' : 'red',
                marginLeft: '8px',
              }}
            >
              {dustbin.isConnected ? '● Online' : '● Offline'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {dustbin.id} ({dustbin.level}%)
          </p>
        </div>
      </div>

      <CircularGauge value={dustbin.level} size={100} strokeWidth={8} />

      <div className="flex items-center justify-between w-full">
        <span className={cn('text-xs font-medium px-2 py-1 rounded-full', {
          'bg-status-green/10 text-status-green': status === 'green',
          'bg-status-yellow/10 text-status-yellow': status === 'yellow',
          'bg-status-red/10 text-status-red': status === 'red',
        })}>
          {getFillLevelLabel(status)}
        </span>
      </div>
    </div>
  );
};

export default DustbinCard;
