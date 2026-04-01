import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navigate } from 'react-router-dom';
import { useRealtimeLevels } from '@/hooks/useRealtimeData';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import StatCard from '@/components/dashboard/StatCard';
import FloorCard from '@/components/dashboard/FloorCard';
import DustbinCard from '@/components/dashboard/DustbinCard';
import AlertBanner from '@/components/dashboard/AlertBanner';
import WasteCharts from '@/components/dashboard/WasteCharts';
import { Button } from '@/components/ui/button';
import { Building, Trash2, AlertTriangle, Gauge, ArrowLeft, ChevronRight } from 'lucide-react';


const Dashboard: React.FC = () => {
  const { isAuthenticated, user, companyData: baseCompanyData, isLoading } = useAuth();
  const companyData = useRealtimeLevels(user?.companyId, baseCompanyData);
  const [selectedFloorNo, setSelectedFloorNo] = useState<number | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);

  if (!isAuthenticated && !isLoading) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading company data...</p>
      </div>
    );
  }

  if (!companyData) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h2 className="text-lg font-semibold">Company data not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We could not load company details for this account. Check the Firebase
            `users` and `companies` records for this login.
          </p>
        </div>
      </div>
    );
  }

  const totalFloors = companyData.floors.length;
  const totalDustbins = companyData.floors.reduce((acc, f) => acc + f.dustbins.length, 0);
  const criticalDustbins = companyData.floors
    .flatMap(f => f.dustbins)
    .filter(d => d.level > 80);
  const fullDustbins = criticalDustbins.filter(d => d.level === 100);
  const overallAverage = Math.round(
    companyData.floors.flatMap(f => f.dustbins).reduce((acc, d) => acc + d.level, 0) / totalDustbins
  );

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Alerts */}
        {!alertDismissed && fullDustbins.length > 0 && (
          <AlertBanner
            type="critical"
            message="Immediate attention required!"
            count={fullDustbins.length}
            onDismiss={() => setAlertDismissed(true)}
          />
        )}

        {!alertDismissed && criticalDustbins.length > 0 && fullDustbins.length === 0 && (
          <AlertBanner
            type="warning"
            message="Some dustbins are approaching full capacity"
            count={criticalDustbins.length}
            onDismiss={() => setAlertDismissed(true)}
          />
        )}

        {selectedFloorNo !== null && (() => {
          const selectedFloor = companyData.floors.find(f => f.floor_no === selectedFloorNo);
          if (!selectedFloor) return null;
          return (
          /* Floor Detail View */
          <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFloorNo(null)}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Overview
              </Button>
              <div className="h-6 w-px bg-border" />
              <div>
                <h2 className="text-xl font-bold">Floor {selectedFloor.floor_no}</h2>
                <p className="text-sm text-muted-foreground">{selectedFloor.name}</p>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {selectedFloor.dustbins.map((dustbin, index) => (
                <DustbinCard
                  key={dustbin.id}
                  dustbin={dustbin}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                />
              ))}
            </div>
          </div>
          );
        })()}
        {selectedFloorNo === null && (
          /* Main Dashboard View */
          <>
            {/* Stats Grid */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Floors"
                value={totalFloors}
                icon={Building}
                variant="gradient"
              />
              <StatCard
                title="Total Dustbins"
                value={totalDustbins}
                icon={Trash2}
                subtitle="Across all floors"
              />
              <StatCard
                title="Needs Attention"
                value={criticalDustbins.length}
                icon={AlertTriangle}
                subtitle=">80% capacity"
                variant={criticalDustbins.length > 0 ? 'critical' : 'default'}
              />
              <StatCard
                title="Overall Average"
                value={`${overallAverage}%`}
                icon={Gauge}
                subtitle="Fill level"
              />
            </div>

            {/* Floor Overview */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Floor Overview</h2>
                <span className="text-sm text-muted-foreground">
                  Click on a floor to view dustbins
                </span>
              </div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {companyData.floors.map((floor, index) => (
                  <FloorCard
                    key={floor.floor_no}
                    floor={floor}
                    onClick={() => setSelectedFloorNo(floor.floor_no)}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                  />
                ))}
              </div>
            </section>

            {/* Charts */}
            <section>
              <h2 className="text-lg font-semibold mb-4">Analytics</h2>
              <WasteCharts floors={companyData.floors} />
            </section>

            {/* Critical Dustbins Quick View */}
            {criticalDustbins.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-status-red">Critical Dustbins</h2>
                  <span className="text-sm text-muted-foreground">
                    {criticalDustbins.length} requiring immediate attention
                  </span>
                </div>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {criticalDustbins.slice(0, 8).map((dustbin) => (
                    <DustbinCard key={dustbin.id} dustbin={dustbin} />
                  ))}
                </div>
                {criticalDustbins.length > 8 && (
                  <div className="mt-4 text-center">
                    <Button variant="outline" className="gap-2">
                      View all {criticalDustbins.length} critical dustbins
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
