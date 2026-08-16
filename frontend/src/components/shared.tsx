import { AlertCircle, ArrowUpRight, Check, Clock3, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = status === 'critical' || status === 'warning' || status === 'expiring' || status === 'escalated'
    ? 'danger' : status === 'active' || status === 'analyzing' || status === 'dispatched' || status === 'assigned'
      ? 'amber' : status === 'complete' || status === 'available' || status === 'matched' || status === 'monitoring' || status === 'verified'
        ? 'teal' : 'slate';
  return <span data-testid={`status-badge-${status}`} className={`status-badge status-${tone}`}><span className="status-dot" />{label ?? status.replace('_', ' ')}</span>;
}

export function StatCard({ label, value, sublabel, icon: Icon, accent = 'coral', testId }: {
  label: string; value: string | number; sublabel: string; icon: typeof Clock3; accent?: 'coral' | 'teal' | 'amber'; testId: string;
}) {
  return <div data-testid={testId} className="surface-card relative overflow-hidden p-5 animate-rise-in">
    <div className={`absolute right-0 top-0 h-1 w-16 rounded-bl-full ${accent === 'coral' ? 'bg-primary' : accent === 'teal' ? 'bg-secondary' : 'bg-amber-500'}`} />
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="label-caps">{label}</p>
        <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{sublabel}</p>
      </div>
      <div className={`rounded-xl p-2.5 ${accent === 'coral' ? 'bg-red-50 text-primary' : accent === 'teal' ? 'bg-cyan-50 text-secondary' : 'bg-amber-50 text-amber-700'}`}><Icon size={18} /></div>
    </div>
  </div>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className}`} aria-label="Loading" />;
}

export function LoadingPanel({ rows = 3 }: { rows?: number }) {
  return <div className="surface-card space-y-4 p-5">{Array.from({ length: rows }).map((_, i) => <div key={i} className="flex items-center gap-3"><Skeleton className="h-9 w-9 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-2/5" /><Skeleton className="h-3 w-3/5" /></div></div>)}</div>;
}

export function ErrorPanel({ onRetry, message = 'Live operational data could not be reached.' }: { onRetry: () => void; message?: string }) {
  return <div data-testid="state-error" className="surface-card flex flex-col items-center justify-center gap-3 p-10 text-center"><AlertCircle className="text-primary" size={28} /><p className="font-semibold">Signal interrupted</p><p className="max-w-sm text-sm text-muted-foreground">{message}</p><button data-testid="button-retry" onClick={onRetry} className="btn btn-quiet"><RefreshCw size={15} /> Retry connection</button></div>;
}

export function EmptyPanel({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div data-testid="state-empty" className="surface-card flex flex-col items-center justify-center gap-3 p-10 text-center"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-secondary"><Check size={22} /></div><p className="font-semibold">{title}</p><p className="max-w-sm text-sm text-muted-foreground">{detail}</p>{action}</div>;
}

export function SectionTitle({ eyebrow, title, detail, action }: { eyebrow?: string; title: string; detail?: string; action?: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div>{eyebrow && <p className="label-caps text-primary">{eyebrow}</p>}<h2 className="mt-1 text-xl font-extrabold tracking-tight">{title}</h2>{detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}</div>{action}</div>;
}

export function ArrowAction({ children, onClick, testId }: { children: ReactNode; onClick: () => void; testId: string }) {
  return <button data-testid={testId} onClick={onClick} className="inline-flex items-center gap-1 text-sm font-bold text-primary transition-transform hover:translate-x-0.5">{children}<ArrowUpRight size={15} /></button>;
}