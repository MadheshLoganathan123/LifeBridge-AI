import {
  Check,
  CircleDot,
  Clock3,
  Cpu,
  Navigation,
  RefreshCw,
  Search,
  ShieldCheck,
  Siren,
  Zap,
} from 'lucide-react';
import { AgentEvent } from '../services/api';
import { StatusBadge } from './shared';

interface AgentTimelineProps {
  events: AgentEvent[];
  currentStatus?: string;
}

const pipelinePhases = [
  { key: 'perceive', label: 'Perceive', icon: Search, type: 'Deterministic' },
  { key: 'reason', label: 'Reason', icon: Cpu, type: 'LLM Multi-Constraint' },
  { key: 'plan', label: 'Plan', icon: Navigation, type: 'LLM Logistics' },
  { key: 'act', label: 'Act', icon: Zap, type: 'Deterministic API' },
  { key: 'verify', label: 'Verify', icon: ShieldCheck, type: 'Telemetry Validation' },
  { key: 'recover', label: 'Recover / Confirm', icon: RefreshCw, type: 'Autonomous Fallback' },
];

export function AgentPipelineStepper({ currentPhase }: { currentPhase: string }) {
  const getPhaseState = (key: string) => {
    const order = ['perceive', 'reason', 'plan', 'act', 'verify', 'recover', 'confirmed'];
    const currentIndex = order.indexOf(currentPhase.toLowerCase());
    const itemIndex = order.indexOf(key);

    if (itemIndex < currentIndex || currentPhase === 'confirmed' || currentPhase === 'completed') return 'complete';
    if (itemIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="surface-card p-5 overflow-x-auto">
      <div className="flex items-center justify-between min-w-[650px] gap-2">
        {pipelinePhases.map((phase, idx) => {
          const state = getPhaseState(phase.key);
          const Icon = phase.icon;
          return (
            <div key={phase.key} className="flex-1 flex items-center">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                    state === 'complete'
                      ? 'border-secondary bg-secondary text-white'
                      : state === 'active'
                      ? 'border-primary bg-primary/10 text-primary animate-pulse'
                      : 'border-border bg-muted/40 text-muted-foreground'
                  }`}
                >
                  {state === 'complete' ? <Check size={18} /> : <Icon size={17} />}
                </div>
                <p className="mt-2 text-xs font-extrabold">{phase.label}</p>
                <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{phase.type}</p>
              </div>
              {idx < pipelinePhases.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 rounded ${
                    state === 'complete' ? 'bg-secondary' : 'bg-border'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AgentExecutionTimeline({ events }: AgentTimelineProps) {
  if (!events || events.length === 0) {
    return (
      <div className="surface-card p-6 text-center text-muted-foreground">
        <Clock3 size={24} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm font-semibold">No operational agent events received yet.</p>
      </div>
    );
  }

  return (
    <div className="surface-card overflow-hidden p-5">
      <div className="relative space-y-0">
        {events.map((event, index) => (
          <div key={event.id || index} data-testid={`event-${event.id}`} className="relative flex gap-4 pb-6 last:pb-0">
            <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-card bg-card">
              {event.status === 'complete' ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-white">
                  <Check size={13} />
                </span>
              ) : event.status === 'active' ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white animate-pulse">
                  <CircleDot size={13} />
                </span>
              ) : event.status === 'warning' || event.status === 'failed' ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white">
                  <Siren size={13} />
                </span>
              ) : (
                <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
              )}
            </div>

            {index < events.length - 1 && <div className="absolute left-[15px] top-8 h-full w-px bg-border" />}

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-bold">
                    {event.phase}
                  </span>
                  <StatusBadge status={event.status} />
                </div>
                {event.latencyMs && (
                  <span className="font-mono text-[10px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded">
                    {event.latencyMs}ms
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-bold text-foreground">{event.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{event.detail}</p>
              <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">{event.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
