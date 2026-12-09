import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  BarChart,
  BookOpen,
  ClipboardList,
  Menu,
  PanelLeft,
  RefreshCw,
  Target,
  Star,
  Users
} from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

import replitLogo from '@/assets/replit-logo.svg';

import AccountOverview from './pages/account-overview';
import OrgChartPage from './pages/org-chart';
import DiscoveryTemplatePage from './pages/discovery-template';
import ValueHypothesisPage from './pages/value-hypothesis';
import ThreeWhysPage from './pages/three-whys';
import MetricsPage from './pages/metrics';
import CallSummaryPage from './pages/call-summary';
import IntakePage from './pages/intake';
import RelevantCustomerExamplesPage from './pages/relevant-customer-examples';
import { ConnectedStack } from './components/connected-stack';

import { useGetThesis, getGetThesisQueryKey } from '@workspace/api-client-react';
import { normalizeWorkspace } from './hooks/use-normalized-workspace';
import { Breadcrumb } from './components/shared';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
    },
  },
});

const navItems = [
  { href: '/', label: 'Account Overview', icon: PanelLeft },
  { href: '/discovery', label: 'Discovery Template', icon: ClipboardList },
  { href: '/value-hypothesis', label: 'Value Hypothesis', icon: BookOpen },
  { href: '/whys', label: '3 Whys', icon: Target },
  { href: '/metrics', label: 'Metrics', icon: BarChart },
  { href: '/org-chart', label: 'Org Chart', icon: Users },
  { href: '/summary', label: 'Call Summary & Action Items', icon: RefreshCw },
];

function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const accountQuery = useGetThesis({ query: { queryKey: getGetThesisQueryKey() } });
  const thesis = accountQuery.data ? normalizeWorkspace(accountQuery.data) : undefined;
  const account = thesis?.account;
  const activeHref = location === '/' ? '/' : navItems.find((item) => item.href !== '/' && location.startsWith(item.href))?.href ?? location;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} data-testid="sidebar-navigation">
        <div className="brand-lockup">
          <img src={replitLogo} alt="Replit" className="sidebar-logo" />
          <div className="brand-subtitle">AE Disco Intelligence</div>
        </div>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${activeHref === item.href ? 'nav-link-active' : ''}`}
                data-testid={`link-${item.label.toLowerCase().replaceAll(' ', '-')}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon strokeWidth={1.8} className="nav-icon" />
                <span className="nav-link-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        {account && (
          <ConnectedStack
            account="Deloitte"
            thesis={thesis}
            examplesLink={
              <Link
                href="/examples"
                className={`nav-link ${activeHref === '/examples' ? 'nav-link-active' : ''}`}
                data-testid="link-relevant-customer-examples"
                onClick={() => setMobileOpen(false)}
              >
                <Star strokeWidth={1.8} className="nav-icon" />
                <span className="nav-link-label">Relevant Customer Examples</span>
              </Link>
            }
          />
        )}
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-context">
            <button className="navigation-toggle" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation" data-testid="button-toggle-navigation">
              <Menu size={18} />
            </button>
            <div data-testid="text-account-context"><Breadcrumb account="Deloitte" simulated /></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                className="flex items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-[var(--paper)] border border-transparent hover:border-[var(--line)]"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ochre)] text-[11px] font-bold text-white">B</div>
                <span className="text-body font-semibold text-[var(--ink)] whitespace-nowrap">Bonnie ▾</span>
              </button>
              {userDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />
                  <div className="absolute top-full right-0 mt-2 w-48 overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--paper-bright)] shadow-md z-50">
                    <div className="bg-[var(--section-header-bg)] px-3 py-3 border-b border-[var(--line)]">
                      <div className="text-body font-semibold text-[var(--ink)]">Bonnie</div>
                      <div className="text-[12px] text-[var(--ink-soft)]">Account Executive</div>
                    </div>
                    <button
                      type="button"
                      className="w-full whitespace-nowrap px-3 py-2 text-left text-body text-[var(--ink)] transition-colors hover:text-[var(--cobalt)]"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <span className="inline-flex items-baseline gap-1">
                        <span className="font-normal">Audit History</span>
                        <span className="text-meta font-normal">(Coming in v2)</span>
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

function Router() {
  return (
    <ErrorBoundary resetKey={useLocation()[0]}>
      <Shell>
        <Switch>
          <Route path="/" component={AccountOverview} />
          <Route path="/org-chart" component={OrgChartPage} />
          <Route path="/intake" component={IntakePage} />
          <Route path="/discovery" component={DiscoveryTemplatePage} />
          <Route path="/value-hypothesis" component={ValueHypothesisPage} />
          <Route path="/whys" component={ThreeWhysPage} />
          <Route path="/metrics" component={MetricsPage} />
          <Route path="/examples" component={RelevantCustomerExamplesPage} />
          <Route path="/summary" component={CallSummaryPage} />
          <Route component={NotFound} />
        </Switch>
      </Shell>
    </ErrorBoundary>
  );
}

function App() {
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

export default App;
