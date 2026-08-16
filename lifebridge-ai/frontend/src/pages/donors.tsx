import {
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, DonorItem } from '../services/api';
import { LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';

export default function Donors() {
  const donorsQuery = useQuery<DonorItem[]>({
    queryKey: ['/donors'],
    queryFn: api.listDonors,
    refetchInterval: 5000,
  });

  const donors = donorsQuery.data ?? [];

  if (donorsQuery.isLoading) return <LoadingPanel rows={6} />;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-primary font-bold">Rapid Response Community</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Verified On-Call Donors</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl">
            Pre-screened voluntary donor pool activated when rare antigens or bulk trauma requirements exceed bank stock.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-card border border-border px-4 py-2.5 shadow-xs">
          <UsersRound size={18} className="text-secondary" />
          <span className="text-xs text-muted-foreground">Active Pool:</span>
          <span className="font-mono text-base font-extrabold text-foreground">{donors.length} Verified</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {donors.map((donor) => (
          <div key={donor.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-secondary/15 text-secondary flex items-center justify-center font-extrabold text-sm">
                  {donor.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-foreground">{donor.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin size={11} /> {donor.location}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-red-50 dark:bg-red-950/50 text-primary">
                {donor.bloodGroup}
              </span>
            </div>

            <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Distance to Hub:</span>
                <span className="font-mono font-bold text-foreground">{donor.distanceKm} km</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Reliability Score:</span>
                <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                  {donor.reliabilityScore ?? 95}% Verified
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Last Pinged:</span>
                <span className="font-mono text-muted-foreground">{donor.lastActive}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
              <StatusBadge status={donor.availability} label={donor.availability.replaceAll('_', ' ')} />
              {donor.verified && (
                <span className="text-secondary flex items-center gap-1 font-bold text-[11px]">
                  <ShieldCheck size={13} /> KYC Verified
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
