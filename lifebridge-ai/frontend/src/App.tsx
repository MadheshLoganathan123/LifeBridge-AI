import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { AppShell } from './components/app-shell';
import { ErrorBoundary } from './components/error-boundary';
import { Toaster } from './components/ui/toaster';
import { TooltipProvider } from './components/ui/tooltip';

// Pages
import Dashboard from './pages/dashboard';
import EmergencyNew from './pages/emergency-new';
import EmergencyDetail from './pages/emergency-detail';
import ActiveCoordination from './pages/active-coordination';
import Inventory from './pages/inventory';
import Donors from './pages/donors';
import Logistics from './pages/logistics';
import RecoveryStatus from './pages/recovery-status';
import Settings from './pages/settings';
import NotFound from './pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <RoutedErrorBoundary>
      <AppShell>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/coordination" component={ActiveCoordination} />
          <Route path="/emergency/new" component={EmergencyNew} />
          <Route path="/emergency/:id" component={EmergencyDetail} />
          <Route path="/inventory" component={Inventory} />
          <Route path="/donors" component={Donors} />
          <Route path="/logistics" component={Logistics} />
          <Route path="/recovery" component={RecoveryStatus} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </AppShell>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
