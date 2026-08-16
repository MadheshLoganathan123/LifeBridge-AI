import {
  ArrowLeft,
  Check,
  Clock3,
  MapPin,
  RefreshCw,
  Route as RouteIcon,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api, Emergency, AgentEvent, RouteResult } from '../services/api';
import { ErrorPanel, LoadingPanel, SectionTitle, StatusBadge } from '../components/shared';
import { AgentExecutionTimeline, AgentPipelineStepper } from '../components/agent-timeline';

export default function EmergencyDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? '';
  const [, setLocation] = useLocation();

  const requestQuery = useQuery<Emergency>({
    queryKey: ['/emergency-requests', id],
    queryFn: () => api.getEmergencyRequest(id),
    enabled: Boolean(id),
    refetchInterval: 3000,
  });

  const eventsQuery = useQuery<AgentEvent[]>({
    queryKey: ['/agent/runs', id, 'events'],
    queryFn: () => api.listAgentEvents(id),
    enabled: Boolean(id),
    refetchInterval: 3000,
  });

  const recoverMutation = useMutation({
    mutationFn: (reason: string) => api.recoverEmergencyRequest(id, reason),
    onSuccess: (result) => {
      if (result.request?.id) {
        void requestQuery.refetch();
        void eventsQuery.refetch();
      }
    },
  });

  const escalateMutation = useMutation({
    mutationFn: (reason: string) => api.escalateCase(id, reason),
    onSuccess: () => {
      void requestQuery.refetch();
      void eventsQuery.refetch();
    },
  });

  const [route, setRoute] = useState<RouteResult | null>(null);
  const routeMutation = useMutation({
    mutationFn: ({ origin, destination }: { origin: string; destination: string }) =>
      api.calculateRoute(origin, destination),
    onSuccess: (res) => setRoute(res),
  });

  const request = requestQuery.data;

  if (requestQuery.isLoading || eventsQuery.isLoading) {
    return <LoadingPanel rows={6} />;
  }

  if (requestQuery.isError || !request) {
    return (
      <ErrorPanel
        onRetry={() => {
          void requestQuery.refetch();
          void eventsQuery.refetch();
        }}
        message="This emergency request is not available right now."
      />
    );
  }

  const events = eventsQuery.data ?? [];

  const requestRoute = () => {
    routeMutation.mutate({
      origin: request.selectedResource || request.hospitalLocation,
      destination: request.hospitalLocation,
    });
  };

  const handleRecover = () => {
    recoverMutation.mutate('Simulated resource / driver unresponsiveness');
  };

  const handleEscalate = () => {
    escalateMutation.mutate('Dispatcher manual escalation requested');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" data-testid="link-back-from-detail" className="icon-button">
            <ArrowLeft size={17} />
          </Link>
          <div>
            <p className="label-caps text-primary font-bold">Emergency Coordination Lane / {id.slice(0, 8)}</p>
            <h1 data-testid="text-patient-name" className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
              {request.patientName}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={request.urgency} label={request.urgency} />
          <StatusBadge status={request.status} label={request.status} />
        </div>
      </div>

      {/* Top Stepper Pipeline */}
      <AgentPipelineStepper currentPhase={request.status} />

      {/* Top Metric Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <DetailMetric
          label="Time to Intervention"
          value={`${request.etaMinutes} min`}
          icon={Clock3}
          tone="coral"
          testId="detail-eta"
        />
        <DetailMetric
          label="Match Confidence"
          value={`${Math.round(request.confidence * 100)}%`}
          icon={ShieldCheck}
          tone="teal"
          testId="detail-confidence"
        />
        <DetailMetric
          label="Target Resource"
          value={`${request.bloodGroup} · ${request.quantity} units`}
          icon={Siren}
          tone="amber"
          testId="detail-resource"
        />
        <DetailMetric
          label="Destination Trauma Bay"
          value={request.hospital}
          icon={MapPin}
          tone="slate"
          testId="detail-destination"
        />
      </div>

      {/* Main Grid: Left = Audit Trail; Right = Route & Actions */}
      <div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
        {/* Left: Agent Activity Audit Trail */}
        <section className="space-y-4">
          <SectionTitle
            eyebrow="Autonomous Audit Trail"
            title="Operational Agent Events"
            detail="Auditable log of actions performed across the 6-stage pipeline (Perceive, Reason, Plan, Act, Verify, Recover)."
          />
          <AgentExecutionTimeline events={events} currentStatus={request.status} />
        </section>

        {/* Right: Dispatch Plan, Route Intelligence & Recovery Actions */}
        <section className="space-y-6">
          {/* Matched Resource Card */}
          <div className="surface-card p-5">
            <SectionTitle
              eyebrow="Allocated Biological Asset"
              title="Dispatch & Logistics Plan"
              action={
                <span className="flex items-center gap-1 text-xs font-bold text-secondary">
                  <span className="live-pip live-pip-small" /> Live Telemetry
                </span>
              }
            />
            <div className="rounded-xl border border-border bg-background p-4 mt-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-primary font-bold">
                    {request.bloodGroup} · {request.quantity} unit(s)
                  </p>
                  <h3 data-testid="text-selected-resource" className="mt-1 text-base font-extrabold text-foreground">
                    {request.selectedResource || 'Evaluating compatible resource network…'}
                  </h3>
                </div>
                <div className="rounded-lg bg-accent p-2 text-secondary">
                  <ShieldCheck size={20} />
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{request.matchSummary}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/60 p-3">
                <p className="label-caps font-bold">Carrier / Unit</p>
                <p className="mt-1 text-xs font-bold text-foreground">
                  {request.assignedCourierName || 'Rapid Response 07 (Ambulance)'}
                </p>
              </div>
              <div className="rounded-lg bg-muted/60 p-3">
                <p className="label-caps font-bold">Destination Facility</p>
                <p className="mt-1 truncate text-xs font-bold text-foreground">{request.hospital}</p>
              </div>
            </div>
          </div>

          {/* Route Intelligence Card */}
          <div className="surface-card p-5">
            <SectionTitle eyebrow="OSRM Route Intelligence" title={route ? 'Route Scored' : 'Live Corridor & ETA'} />
            <div className="route-visual rounded-xl bg-card border border-border p-4 my-3">
              <div className="route-line">
                <span />
                <span />
                <span />
              </div>
              <div className="flex items-start justify-between gap-4 mt-2">
                <div>
                  <p className="label-caps">Dispatch Origin</p>
                  <p className="mt-1 text-xs font-bold text-foreground">
                    {route?.origin || request.selectedResource || 'Central Blood Bank'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="label-caps">Receiving Bay</p>
                  <p className="mt-1 text-xs font-bold text-foreground">{route?.destination || request.hospital}</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between pt-3 border-t border-border">
                <span className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                  <Clock3 size={16} className="text-primary" /> {route?.durationMinutes ?? request.etaMinutes} min
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {route?.distanceKm ? `${route.distanceKm} km` : '12.8 km (Urban Corridor)'}
                </span>
              </div>
            </div>

            {route && (
              <p data-testid="text-route-provider" className="mt-2 text-xs text-muted-foreground">
                Route calculated by {route.provider} · Status: {route.routeStatus}
              </p>
            )}

            <button
              data-testid="button-calculate-route"
              onClick={requestRoute}
              disabled={routeMutation.isPending}
              className="btn btn-secondary mt-3 w-full justify-center flex items-center gap-2"
            >
              <RouteIcon size={15} />{' '}
              {routeMutation.isPending ? 'Scoring live route with OSRM…' : 'Refresh Route Score (OSRM)'}
            </button>
          </div>

          {/* Autonomous Recovery & Fallback Simulator */}
          <div className="surface-card border-primary/30 bg-red-50/40 dark:bg-red-950/20 p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-red-100 dark:bg-red-900/50 p-2 text-primary">
                <RefreshCw size={18} />
              </div>
              <div className="flex-1">
                <h3 className="font-extrabold text-foreground">Autonomous Recovery &amp; Fallback</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Simulate a courier failure or blood bank depletion to test the agent's autonomous fallback without restarting the workflow.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    data-testid="button-recover-emergency"
                    onClick={handleRecover}
                    disabled={recoverMutation.isPending || request.status === 'recovered'}
                    className="btn btn-quiet flex items-center gap-1.5 text-xs py-2 px-3"
                  >
                    <Truck size={14} />
                    {recoverMutation.isPending ? 'Recovering…' : 'Simulate Resource Failure & Fallback'}
                  </button>

                  <button
                    onClick={handleEscalate}
                    disabled={escalateMutation.isPending || request.status === 'escalated'}
                    className="btn border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-center gap-1.5 text-xs py-2 px-3 rounded-lg"
                  >
                    <ShieldAlert size={14} /> Escalate to Human Dispatcher
                  </button>
                </div>

                {recoverMutation.isError && (
                  <p className="mt-2 text-xs font-bold text-destructive">Recovery action could not be started.</p>
                )}
                {request.status === 'recovered' && (
                  <p className="mt-2 text-xs font-bold text-secondary flex items-center gap-1">
                    <Check size={13} /> Successfully recovered to secondary standby resource.
                  </p>
                )}
                {request.status === 'escalated' && (
                  <p className="mt-2 text-xs font-bold text-amber-600 flex items-center gap-1">
                    <ShieldAlert size={13} /> Case escalated to central coordinator desk.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function DetailMetric({
  label,
  value,
  icon: Icon,
  tone,
  testId,
}: {
  label: string;
  value: string;
  icon: typeof Clock3;
  tone: string;
  testId: string;
}) {
  return (
    <div data-testid={testId} className="surface-card p-4">
      <div
        className={`mb-3 flex h-8 w-8 items-center justify-center rounded-lg ${
          tone === 'coral'
            ? 'bg-red-50 text-primary dark:bg-red-950/50'
            : tone === 'teal'
            ? 'bg-cyan-50 text-secondary dark:bg-cyan-950/50'
            : tone === 'amber'
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        <Icon size={16} />
      </div>
      <p className="label-caps font-bold">{label}</p>
      <p className="mt-1 truncate text-base font-extrabold text-foreground">{value}</p>
    </div>
  );
}
