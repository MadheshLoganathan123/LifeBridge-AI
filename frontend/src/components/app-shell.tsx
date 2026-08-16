import {
  Activity,
  Boxes,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Radio,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  Siren,
  Sparkles,
  Truck,
  UsersRound,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';

const navItems = [
  { href: '/', label: 'Command Center', icon: LayoutDashboard, badge: 'Live' },
  { href: '/coordination', label: 'Active Coordination', icon: Sparkles, badge: 'Agent' },
  { href: '/emergency/new', label: 'Emergency Intake', icon: Siren },
  { href: '/inventory', label: 'Blood Inventory', icon: Boxes },
  { href: '/donors', label: 'Donor Network', icon: UsersRound },
  { href: '/logistics', label: 'Fleet & Logistics', icon: Truck },
  { href: '/recovery', label: 'Recovery & Fallback', icon: RefreshCw },
  { href: '/settings', label: 'Settings & Profiles', icon: SettingsIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-sidebar text-sidebar-foreground transition-transform duration-300 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sidebar-border px-6 py-5">
          <Link href="/" data-testid="link-brand" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark bg-primary text-white p-2 rounded-xl flex items-center justify-center shadow-md shadow-primary/30">
              <HeartPulse size={20} />
            </span>
            <span>
              <span className="block text-[16px] font-extrabold tracking-tight">LifeBridge AI</span>
              <span className="block font-mono text-[9px] uppercase tracking-[.24em] text-sidebar-foreground/60">
                Autonomous Dispatch
              </span>
            </span>
          </Link>
          <button
            data-testid="button-close-menu"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-sidebar-foreground/60 md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/30 px-3 py-2.5">
            <span className="live-pip" />
            <span className="text-xs font-semibold">Autonomous Grid</span>
            <span className="ml-auto font-mono text-[10px] text-teal-300 font-bold">ACTIVE</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Primary navigation">
          {navItems.map(({ href, label, icon: Icon, badge }) => {
            const isActive = location === href;
            return (
              <Link
                key={href}
                href={href}
                data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`}
                onClick={() => setMobileOpen(false)}
                className={`nav-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-white font-bold shadow-sm'
                    : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground'
                }`}
              >
                <Icon size={17} />
                <span>{label}</span>
                {badge && (
                  <span
                    className={`ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-sidebar-border text-sidebar-foreground/60'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-5">
          <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[.16em] text-sidebar-foreground/50">
            <span className="flex items-center gap-1.5">
              <Activity size={13} /> LangGraph Core
            </span>
            <span className="font-mono text-teal-300">ONLINE</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sidebar-border">
            <div className="animate-pulse-line h-full w-5/6 rounded-full bg-primary" />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="avatar avatar-coral h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
              MC
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">Dr. Maya Chen</p>
              <p className="truncate text-[10px] text-sidebar-foreground/50">Regional Dispatcher</p>
            </div>
            <ShieldCheck size={16} className="text-teal-300" />
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          data-testid="button-close-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Main Content Area */}
      <main className="md:pl-[268px]">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              data-testid="button-open-menu"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-border p-2 md:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span className="font-semibold text-foreground">Mumbai Healthcare Grid</span>
              <span className="text-border">/</span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-primary font-bold">
                {location === '/' ? 'Command Center' : location.slice(1).replaceAll('/', ' / ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-accent/60 px-3 py-1.5 text-xs font-semibold text-accent-foreground sm:flex">
              <span className="live-pip live-pip-small" /> Live Route Scoring: OSRM + Nominatim
            </div>
            <Link
              href="/emergency/new"
              data-testid="btn-header-emergency"
              className="btn btn-primary flex items-center gap-1.5 text-xs py-2 px-3 shadow-xs"
            >
              <Siren size={14} /> Open Emergency Lane
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-7 lg:px-9">{children}</div>
      </main>
    </div>
  );
}