import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { api, Emergency } from '../services/api';
import { LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';

export default function RecoveryStatus() {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [simulatedFailure, setSimulatedFailure] = useState<string>('courier_breakdown');

  const requestsQuery = useQuery<Emergency[]>({
    queryKey: ['/emergency-requests'],
    queryFn: api.listEmergencyRequests,
    refetchInterval: 4000,
  });

  const requests = requestsQuery.data ?? [];
  const activeCase = requests.find((r) => r.id === selectedCaseId) || requests[0];

  const recoverMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api.recoverEmergencyRequest(id, reason),
    onSuccess: () => {
      void requestsQuery.refetch();
    },
  });

  const escalateMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api.escalateCase(id, reason),
    onSuccess: () => {
      void requestsQuery.refetch();
    },
  });

  const triggerRecovery = () => {
    if (!activeCase) return;
    const reason =
      simulatedFailure === 'courier_breakdown'
        ? 'Assigned ambulance reported mechanical breakdown'
        : simulatedFailure === 'inventory_depletion'
        ? 'Primary blood bank reported stock discrepancy during packaging'
        : 'Driver unresponsive to digital dispatch ping';
    recoverMutation.mutate({ id: activeCase.id, reason });
  };

  const triggerEscalation = () => {
    if (!activeCase) return;
    escalateMutation.mutate({
      id: activeCase.id,
      reason: 'Manual dispatcher escalation initiated from Recovery Center',
    });
  };

  if (requestsQuery.isLoading) return <LoadingPanel rows={6} />;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-primary font-bold">Autonomous Resiliency Engine</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
            Recovery &amp; Fallback Manager
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Inspect how the agent handles unexpected disruptions, switches standby candidate resources without restarting workflows, and bounds retry limits.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main: Recovery Strategy & Active Failure Simulator */}
        <div className="space-y-6">
          <div className="surface-card p-6 border-l-4 border-l-primary space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-primary text-white">
                <RefreshCw size={18} />
              </span>
              <div>
                <h2 className="font-extrabold text-foreground text-base">Autonomous Fallback Protocol</h2>
                <p className="text-xs text-muted-foreground">
                  Upon verification deficit, the Recovery Agent chooses alternate inventory or couriers with a hard cap (max 3 retries) before human escalation.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 pt-2">
              <div className="rounded-xl border border-border bg-background p-3.5 space-y-1">
                <span className="label-caps">Tier 1 Strategy</span>
                <p className="text-xs font-bold text-foreground">Alternate Blood Bank</p>
                <p className="text-[11px] text-muted-foreground">Switches to pre-ranked secondary facility.</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5 space-y-1">
                <span className="label-caps">Tier 2 Strategy</span>
                <p className="text-xs font-bold text-foreground">On-Call Donor Pool</p>
                <p className="text-[11px] text-muted-foreground">Pings verified KYC donors via SMS/WhatsApp.</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5 space-y-1">
                <span className="label-caps">Tier 3 Strategy</span>
                <p className="text-xs font-bold text-foreground">Human Dispatcher Escalation</p>
                <p className="text-[11px] text-muted-foreground">Transfers complete telemetry to trauma desk.</p>
              </div>
            </div>
          </div>

          {/* Active Case Selector & Simulator */}
          <div className="surface-card p-6 space-y-5">
            <SectionTitle eyebrow="Simulator Controls" title="Simulate Disruption on Active Case" />

            {requests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active cases to simulate on.</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="field-label">Target Emergency Case</label>
                  <select
                    className="field-input"
                    value={activeCase?.id || ''}
                    onChange={(e) => setSelectedCaseId(e.target.value)}
                  >
                    {requests.map((r) => (
                      <option key={r.id} value={r.id}>
                        #{r.id.slice(0, 8)} — {r.patientName} ({r.bloodGroup} · {r.hospital}) [Status: {r.status}]
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="field-label">Simulated Failure Mode</label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => setSimulatedFailure('courier_breakdown')}
                      className={`p-3 rounded-xl border text-left text-xs transition-all ${
                        simulatedFailure === 'courier_breakdown'
                          ? 'border-primary bg-red-50 dark:bg-red-950/40 text-primary font-bold ring-1 ring-primary'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <Truck size={16} className="mb-1.5" />
                      Ambulance Breakdown
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulatedFailure('inventory_depletion')}
                      className={`p-3 rounded-xl border text-left text-xs transition-all ${
                        simulatedFailure === 'inventory_depletion'
                          ? 'border-primary bg-red-50 dark:bg-red-950/40 text-primary font-bold ring-1 ring-primary'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <AlertTriangle size={16} className="mb-1.5" />
                      Stock Depletion
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulatedFailure('driver_unresponsive')}
                      className={`p-3 rounded-xl border text-left text-xs transition-all ${
                        simulatedFailure === 'driver_unresponsive'
                          ? 'border-primary bg-red-50 dark:bg-red-950/40 text-primary font-bold ring-1 ring-primary'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <Clock3 size={16} className="mb-1.5" />
                      Driver Timeout
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    onClick={triggerRecovery}
                    disabled={recoverMutation.isPending || !activeCase}
                    className="btn btn-primary flex items-center gap-2"
                  >
                    <RotateCcw size={15} />
                    {recoverMutation.isPending ? 'Executing Fallback…' : 'Trigger Autonomous Recovery'}
                  </button>

                  <button
                    onClick={triggerEscalation}
                    disabled={escalateMutation.isPending || !activeCase}
                    className="btn border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-center gap-2 rounded-lg py-2.5 px-4 text-xs font-bold"
                  >
                    <ShieldAlert size={15} /> Escalate Immediately
                  </button>
                </div>

                {recoverMutation.isSuccess && (
                  <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-secondary text-secondary text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 size={16} /> Autonomous recovery triggered! Re-evaluated candidate pool.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Aside: Active Case Status Inspection */}
        <aside className="space-y-4">
          <div className="surface-card p-5 space-y-4">
            <SectionTitle eyebrow="Case Inspection" title="Telemetry Snapshot" />
            {activeCase ? (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Case ID:</span>
                  <span className="font-mono font-bold text-foreground">#{activeCase.id}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Patient:</span>
                  <span className="font-bold text-foreground">{activeCase.patientName}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Current Status:</span>
                  <StatusBadge status={activeCase.status} label={activeCase.status} />
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Allocated Resource:</span>
                  <span className="font-medium text-foreground truncate max-w-[160px]">
                    {activeCase.selectedResource || 'None'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Recovery Cycles:</span>
                  <span className="font-mono font-bold text-primary">{activeCase.recoveryCount || 0} / 3</span>
                </div>

                <div className="pt-2">
                  <Link
                    href={`/emergency/${activeCase.id}`}
                    className="btn btn-secondary w-full justify-center flex items-center gap-2 text-xs"
                  >
                    Open Case Detail <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Select a case to inspect telemetry.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
