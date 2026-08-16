import {
  Activity,
  ArrowRight,
  Clock3,
  Cpu,
  Layers,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Siren,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { api, Emergency } from '../services/api';
import { LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';

export default function ActiveCoordination() {
  const requestsQuery = useQuery<Emergency[]>({
    queryKey: ['/emergency-requests'],
    queryFn: api.listEmergencyRequests,
    refetchInterval: 3000,
  });

  const requests = requestsQuery.data ?? [];

  if (requestsQuery.isLoading) {
    return <LoadingPanel rows={6} />;
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-primary font-bold">Autonomous Orchestration Matrix</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Active Agent Coordination</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Live visualization of LangGraph state transitions across all concurrent emergency cases in the healthcare grid.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/emergency/new" className="btn btn-primary flex items-center gap-1.5 text-xs py-2 px-3">
            <Siren size={14} /> Open Lane
          </Link>
        </div>
      </div>

      {/* Pipeline Stage Architecture Overview */}
      <div className="surface-card p-6 border-l-4 border-l-secondary">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-secondary text-white">
              <Sparkles size={18} />
            </span>
            <div>
              <h2 className="font-extrabold text-foreground text-base">LangGraph 6-Stage Autonomous Pipeline</h2>
              <p className="text-xs text-muted-foreground">Deterministic nodes optimize latency (&lt;2s benchmark); LLM powers Reasoning &amp; Planning.</p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-3 py-1 rounded-full">
            Autonomous Resolution: 96.4%
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <StageCard phase="1. Perceive" type="Deterministic" desc="Extracts entities, urgency & compatible donor groups" icon={Layers} />
          <StageCard phase="2. Reason" type="Llama 3.3 / vLLM" desc="Multi-constraint risk & cold-chain analysis" icon={Cpu} />
          <StageCard phase="3. Plan" type="Llama 3.3 / OSRM" desc="Synthesizes multi-leg routing & fallback standbys" icon={Activity} />
          <StageCard phase="4. Act" type="Deterministic API" desc="Executes stock reservation & courier dispatches" icon={Zap} />
          <StageCard phase="5. Verify" type="Telemetry Check" desc="Validates temperature seal & driver confirmation" icon={ShieldCheck} />
          <StageCard phase="6. Recover" type="Bounded Fallback" desc="Autonomous candidate switch on disruption" icon={RefreshCw} />
        </div>
      </div>

      {/* Concurrent Cases Table */}
      <section className="space-y-4">
        <SectionTitle
          eyebrow="Active Operations"
          title="Grid Coordination In-Flight"
          detail="Click any active case to inspect real-time agent telemetry and execution events."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {requests.map((request) => (
            <Link
              key={request.id}
              href={`/emergency/${request.id}`}
              className="surface-card p-5 block group hover:border-primary/60 transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    #{request.id.slice(0, 8)}
                  </span>
                  <h3 className="mt-1 text-base font-extrabold text-foreground group-hover:text-primary transition-colors">
                    {request.patientName}
                  </h3>
                </div>
                <StatusBadge status={request.status} label={request.status} />
              </div>

              <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                <MapPin size={12} /> {request.hospital}
              </p>

              <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Requirement:</span>
                  <span className="font-extrabold text-foreground">
                    {request.bloodGroup} · {request.quantity} units
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Assigned Source:</span>
                  <span className="font-medium text-foreground truncate max-w-[170px]">
                    {request.selectedResource || 'Evaluating…'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Intervention ETA:</span>
                  <span className="font-mono font-bold text-primary">{request.etaMinutes} min</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-bold text-secondary">
                <span className="flex items-center gap-1">
                  <Clock3 size={13} /> {request.recoveryCount || 0} Recovery Cycles
                </span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Inspect <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function StageCard({
  phase,
  type,
  desc,
  icon: Icon,
}: {
  phase: string;
  type: string;
  desc: string;
  icon: typeof Sparkles;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5 space-y-2">
      <div className="flex items-center justify-between">
        <span className="p-1.5 rounded-md bg-muted text-foreground">
          <Icon size={15} />
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{type}</span>
      </div>
      <p className="text-xs font-extrabold text-foreground">{phase}</p>
      <p className="text-[11px] leading-4 text-muted-foreground">{desc}</p>
    </div>
  );
}
