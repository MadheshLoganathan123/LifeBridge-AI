import {
  ArrowRight,
  BatteryCharging,
  Clock3,
  Droplets,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Siren,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { api, DashboardStats, Emergency } from '../services/api';
import { EmptyPanel, ErrorPanel, LoadingPanel, SectionTitle, StatCard, StatusBadge } from '../components/shared';

export default function Dashboard() {
  const statsQuery = useQuery<DashboardStats>({
    queryKey: ['/dashboard/stats'],
    queryFn: api.getDashboardStats,
    refetchInterval: 5000,
  });

  const requestsQuery = useQuery<Emergency[]>({
    queryKey: ['/emergency-requests'],
    queryFn: api.listEmergencyRequests,
    refetchInterval: 5000,
  });

  const stats = statsQuery.data;
  const requests = requestsQuery.data ?? [];

  if (statsQuery.isLoading || requestsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageIntro />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <LoadingPanel rows={1} />
          <LoadingPanel rows={1} />
          <LoadingPanel rows={1} />
          <LoadingPanel rows={1} />
        </div>
        <LoadingPanel rows={4} />
      </div>
    );
  }

  if (statsQuery.isError || requestsQuery.isError) {
    return (
      <div className="space-y-6">
        <PageIntro />
        <ErrorPanel
          onRetry={() => {
            void statsQuery.refetch();
            void requestsQuery.refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageIntro />

      {/* Top Metric Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Emergencies"
          value={stats?.activeEmergencies ?? 0}
          sublabel="Prioritized by clinical SLA"
          icon={Siren}
          testId="metric-active-emergencies"
        />
        <StatCard
          label="Available Blood Units"
          value={stats?.availableUnits ?? 0}
          sublabel="Across verified regional banks"
          icon={Droplets}
          accent="teal"
          testId="metric-available-units"
        />
        <StatCard
          label="Average Transit ETA"
          value={`${stats?.averageEtaMinutes ?? 0} min`}
          sublabel="Real-time OSRM scored"
          icon={Clock3}
          accent="amber"
          testId="metric-average-eta"
        />
        <StatCard
          label="Autonomous Resolutions"
          value={`${stats?.autonomousResolutionRate ?? 95}%`}
          sublabel={`${stats?.recoveryCount ?? 0} recovered today`}
          icon={BatteryCharging}
          testId="metric-active-deliveries"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        {/* Main Priority Queue */}
        <section>
          <SectionTitle
            eyebrow="Autonomous Queue"
            title="Active Emergency Operations"
            detail="Requests are dynamically coordinated by the agent pipeline (Perceive → Reason → Plan → Act → Verify → Recover)."
            action={
              <Link href="/emergency/new" data-testid="link-new-emergency" className="btn btn-primary">
                <Plus size={16} /> Open Emergency Lane
              </Link>
            }
          />

          {requests.length === 0 ? (
            <EmptyPanel
              title="No active emergencies"
              detail="The healthcare corridor is clear. New requests will initiate the agent pipeline immediately upon intake."
            />
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 6).map((request, index) => (
                <Link
                  href={`/emergency/${request.id}`}
                  key={request.id}
                  data-testid={`card-emergency-${request.id}`}
                  className={`surface-card group block p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 ${
                    index === 0 ? 'border-l-4 border-l-primary' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className={`urgency-marker urgency-${request.urgency}`}>
                        <Siren size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            #{request.id.slice(0, 8)}
                          </span>
                          <StatusBadge status={request.urgency} label={request.urgency} />
                          <StatusBadge status={request.status} label={request.status} />
                        </div>
                        <h3 className="mt-1 truncate text-[15px] font-extrabold text-foreground">
                          {request.patientName}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin size={12} /> {request.hospital} · {request.hospitalLocation}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-lg font-bold text-primary">{request.etaMinutes}m</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                        Est. Intervention
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-extrabold text-foreground">{request.bloodGroup}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        {request.quantity} units · {request.selectedResource || 'Evaluating inventory'}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-bold text-secondary transition-transform group-hover:translate-x-1">
                      Inspect Coordination <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Aside: Autonomous Agent Pulse & Readiness */}
        <aside className="space-y-6">
          <section className="surface-card surface-grid overflow-hidden p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="label-caps text-secondary font-bold flex items-center gap-1.5">
                  <Sparkles size={13} /> LangGraph Agent Engine
                </p>
                <h2 className="mt-1 text-lg font-extrabold">{stats?.agentStatus || 'Active Monitoring'}</h2>
              </div>
              <div className="agent-orbit">
                <span />
                <span />
                <ShieldCheck size={18} />
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              LifeBridge coordinates hospitals, blood inventory, on-call donors, and couriers autonomously with bounded recovery fallback.
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
              <span className="text-muted-foreground">Coordination Target</span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-300">&lt; 2.0s per step</span>
            </div>
          </section>

          <section className="surface-card p-5">
            <SectionTitle eyebrow="Real-Time Capacity" title="Resource Readiness" />
            <div className="space-y-4">
              <Readiness label="Donors On-Call" value={stats?.availableDonors ?? 0} max={60} icon={UsersRound} />
              <Readiness label="Inventory Units Ready" value={stats?.availableUnits ?? 0} max={100} icon={Droplets} />
              <Readiness label="Fleet Deliveries Active" value={stats?.activeDeliveries ?? 0} max={15} icon={BatteryCharging} />
            </div>
            <div className="mt-5 flex items-center justify-between pt-2 border-t border-border">
              <Link href="/inventory" className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                Explore Inventory <ArrowRight size={13} />
              </Link>
              <Link href="/recovery" className="inline-flex items-center gap-1 text-xs font-bold text-secondary">
                <RefreshCw size={12} /> Recovery Center
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function PageIntro() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="label-caps text-primary font-bold">Mumbai Emergency Network · Zone North</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl text-foreground">
          Autonomous Coordination Desk<span className="text-primary">.</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          LifeBridge AI is observing inventory, routing ambulances, and coordinating emergency biological assets without manual intervention.
        </p>
      </div>
      <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-xs sm:flex">
        <span className="live-pip" /> <span className="font-semibold">Autonomous Fabric Synchronized</span>
      </div>
    </div>
  );
}

function Readiness({
  label,
  value,
  max,
  icon: Icon,
}: {
  label: string;
  value: number;
  max: number;
  icon: typeof UsersRound;
}) {
  const width = Math.min(100, Math.max(8, (value / max) * 100));
  return (
    <div data-testid={`readiness-${label.toLowerCase().replaceAll(' ', '-')}`}>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="flex items-center gap-2 font-semibold">
          <Icon size={14} className="text-secondary" />
          {label}
        </span>
        <span className="font-mono text-muted-foreground font-medium">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-secondary transition-all" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
