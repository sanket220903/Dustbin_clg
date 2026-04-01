import React from 'react';
import { cn } from '@/lib/utils';
import { Floor, getFillLevelStatus } from '@/types/waste';
import { Layers, Trash2 } from 'lucide-react';

interface FloorCardProps extends React.HTMLAttributes<HTMLDivElement> {
  floor: Floor;
  onClick: () => void;
}

const FloorCard: React.FC<FloorCardProps> = ({ floor, onClick, className, ...props }) => {
  const totalDustbins = floor.dustbins.length;
  const averageLevel = Math.round(
    floor.dustbins.reduce((acc, bin) => acc + bin.level, 0) / totalDustbins
  );
  const criticalBins = floor.dustbins.filter(bin => bin.level > 80).length;
  const status = getFillLevelStatus(averageLevel);

  return (
    <div
      onClick={onClick}
      className={cn('floor-card group', className)}
      {...props}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Floor {floor.floor_no}</h3>
            <p className="text-sm text-muted-foreground">{floor.name}</p>
          </div>
        </div>
        {criticalBins > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-status-red/10 px-2 py-1 text-xs font-medium text-status-red">
            {criticalBins} Critical
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-lg font-semibold">{totalDustbins}</p>
            <p className="text-xs text-muted-foreground">Dustbins</p>
          </div>
        </div>
        <div>
          <p className={cn('text-lg font-semibold', {
            'fill-level-green': status === 'green',
            'fill-level-yellow': status === 'yellow',
            'fill-level-red': status === 'red',
          })}>
            {averageLevel}%
          </p>
          <p className="text-xs text-muted-foreground">Avg. Fill</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4 h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', {
            'fill-bg-green': status === 'green',
            'fill-bg-yellow': status === 'yellow',
            'fill-bg-red': status === 'red',
          })}
          style={{ width: `${averageLevel}%` }}
        />
      </div>
    </div>
  );
};

export default FloorCard;
