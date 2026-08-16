import {
  Boxes,
  Clock3,
  Droplets,
  Filter,
  MapPin,
  Phone,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, BloodInventoryItem } from '../services/api';
import { EmptyPanel, LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';

export default function Inventory() {
  const [filterGroup, setFilterGroup] = useState<string>('all');

  const inventoryQuery = useQuery<BloodInventoryItem[]>({
    queryKey: ['/blood-inventory'],
    queryFn: api.listBloodInventory,
    refetchInterval: 5000,
  });

  const inventory = inventoryQuery.data ?? [];

  const filtered = inventory.filter((item) => {
    if (filterGroup === 'all') return true;
    return item.bloodGroup === filterGroup;
  });

  const totalUnits = inventory.reduce((sum, item) => sum + item.units, 0);

  if (inventoryQuery.isLoading) return <LoadingPanel rows={6} />;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-primary font-bold">Verified Biological Inventory</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Blood Banks &amp; Components</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl">
            Real-time cold-chain monitored inventory across regional blood banks with automated reservation locking.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-card border border-border px-4 py-2.5 shadow-xs">
          <Droplets size={18} className="text-primary" />
          <span className="text-xs text-muted-foreground">Total Grid Units:</span>
          <span className="font-mono text-base font-extrabold text-foreground">{totalUnits}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <span className="text-xs font-bold text-muted-foreground mr-2 flex items-center gap-1">
          <Filter size={13} /> Blood Group:
        </span>
        {['all', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((grp) => (
          <button
            key={grp}
            onClick={() => setFilterGroup(grp)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterGroup === grp
                ? 'bg-primary text-white shadow-xs'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {grp === 'all' ? 'All Groups' : grp}
          </button>
        ))}
      </div>

      {/* Inventory Grid */}
      {filtered.length === 0 ? (
        <EmptyPanel title="No matching units found" detail="Try selecting another blood group filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="surface-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md font-mono text-xs font-bold bg-red-100 dark:bg-red-950/60 text-primary">
                    {item.bloodGroup}
                  </span>
                  <h3 className="mt-2 text-base font-extrabold text-foreground">{item.facility}</h3>
                  <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin size={12} /> {item.location}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-2xl font-black text-foreground">{item.units}</span>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground">Units Ready</p>
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Component:</span>
                  <span className="font-bold text-foreground">{item.component}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Thermometer size={13} className="text-teal-600" /> Storage Temp:
                  </span>
                  <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                    {item.temperatureCelsius ?? 4.0}°C (Active Cold Chain)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Clock3 size={13} /> Expiry Date:
                  </span>
                  <span className="font-mono text-muted-foreground">{item.expiry}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                <StatusBadge status={item.status} label={item.status} />
                <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                  <Phone size={11} /> Verified Dispatch
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
