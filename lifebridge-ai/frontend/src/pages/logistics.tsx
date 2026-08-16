import {
  BatteryCharging,
  Clock3,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Thermometer,
  Truck,
  Zap,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, CourierItem } from '../services/api';
import { LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';

export default function Logistics() {
  const logisticsQuery = useQuery<CourierItem[]>({
    queryKey: ['/couriers'],
    queryFn: api.listLogistics,
    refetchInterval: 4000,
  });

  const couriers = logisticsQuery.data ?? [];

  if (logisticsQuery.isLoading) return <LoadingPanel rows={6} />;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-primary font-bold">Cold-Chain Medical Transport</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Ambulance &amp; Courier Fleet</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl">
            Live telemetry tracking of active cold-chain ambulances, dedicated medical vans, and medical delivery drones.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-card border border-border px-4 py-2.5 shadow-xs">
          <Truck size={18} className="text-secondary" />
          <span className="text-xs text-muted-foreground">Active Fleet Units:</span>
          <span className="font-mono text-base font-extrabold text-foreground">{couriers.length}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {couriers.map((courier) => (
          <div key={courier.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                    courier.type === 'drone'
                      ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-600'
                      : courier.type === 'ambulance'
                      ? 'bg-red-100 dark:bg-red-950/60 text-primary'
                      : 'bg-teal-100 dark:bg-teal-950/60 text-secondary'
                  }`}
                >
                  {courier.type === 'drone' ? <Zap size={18} /> : <Truck size={18} />}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-foreground">{courier.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin size={11} /> {courier.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Capacity / Containment:</span>
                <span className="font-medium text-foreground truncate max-w-[150px]">{courier.capacity}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Thermometer size={13} className="text-teal-600" /> Active Cold-Chain:
                </span>
                <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                  {courier.hasColdChain ? 'Certified (2°-6°C)' : 'Standard'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Clock3 size={13} /> Base Hub ETA:
                </span>
                <span className="font-mono font-bold text-primary">{courier.etaMinutes} min</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
              <StatusBadge status={courier.status} label={courier.status.replaceAll('_', ' ')} />
              <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                <ShieldCheck size={12} className="text-teal-600" /> Telemetry Live
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
