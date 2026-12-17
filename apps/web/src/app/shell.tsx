import * as React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '@/data/store';
import { useIsPro } from '@/components/shared/premium-gate';
import {
  useLeads,
  useProperties,
  useSeasonal,
  useThreads,
  useTickets,
} from '@/api/hooks';
import { useAuth } from '@/api/auth';
import { api } from '@/api/client';
import { queryClient } from '@/api/query';
import { t, daysUntil, formatDate } from '@miftan/shared';
import { cn } from '@/lib/utils';
import { RoleSwitcher } from './role-switcher';
import { Toaster } from '@/components/shared/toaster';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Num } from '@/components/shared/typography';
import { RevenueLensToggle } from '@/components/shared/revenue';
import { NotificationBell } from '@/components/shared/notification-bell';
import { OPEN_TICKET_STATUSES } from '@/data/selectors';
import {
  Banknote,
  Building2,
  CalendarClock,
  FileSignature,
  CalendarCheck2,
  FileText,
  Gauge,
  Home,
  CircleUser,
  LogOut,
  ListChecks,
  Send,
  RotateCcw,
  Search,
  Users,
  Wrench,
  Coins,
  Lock,
  Star,
  Tag,
  Activity,
} from 'lucide-react';
import { Wordmark } from '@/components/shared/wordmark';
import { useIsDemo } from '@/lib/demo';
import { usePortfolio } from '@/personas/owner/portfolio-model';

interface NavItem {
  to: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  count?: number;
  /** Reserved for a paid plan. Shown, not hidden — a locked feature people
      can see is a reason to ask about the plan; a feature they never knew
      existed is not. */
  premium?: boolean;
  /** Top navigation only. A phone's bottom bar holds five tabs before the
      labels stop fitting; the rest stay reachable from the page itself. */
  secondary?: boolean;
}

/* ── Top bar — the one dark band, present in every persona ─── */

function TopBar() {
  const isDemo = useIsDemo();
  const [resetOpen, setResetOpen] = React.useState(false);
  const resetDemo = useStore((s) => s.resetDemo);
  const pushToast = useStore((s) => s.pushToast);
  const { capabilities, user, signOut, refreshMe } = useAuth();
  const [verifySent, setVerifySent] = React.useState(false);
  const today = new Date();
  const todayIso = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  return (
    <header
      style={{ zIndex: 'var(--z-sticky)' }}
      className="relative sticky top-0 flex h-14 shrink-0 items-center gap-3 bg-ink px-3 sm:px-4"
    >
      <div className="flex shrink-0 items-center gap-2">
        <Wordmark size="sm" onInk />
        <time
          dateTime={todayIso}
          className="num-board hidden text-xs font-medium text-signal lg:inline"
        >
          {formatDate(today)}
        </time>
        {isDemo ? (
          <span className="hidden rounded-full bg-white/10 px-2 py-0.5 text-2xs font-bold text-on-ink-muted lg:inline">
            {t.shell.demoBadge}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 justify-center">
        <RoleSwitcher capabilities={capabilities} />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <NotificationBell />
        <NavLink
          to="/account"
          className="press hidden items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold text-on-ink-muted hover:bg-white/10 hover:text-on-ink sm:flex"
        >
          <CircleUser className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{t.shell.account}</span>
        </NavLink>
        <NavLink
          to="/pricing"
          className="press hidden items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold text-on-ink-muted hover:bg-white/10 hover:text-on-ink sm:flex"
        >
          <Tag className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{t.pricing.nav}</span>
        </NavLink>
        {isDemo ? <RevenueLensToggle /> : null}
        {isDemo ? (
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="press flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold text-on-ink-muted hover:bg-white/10 hover:text-on-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.shell.resetDemo}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => void signOut()}
          title={user?.name}
          className="press flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold text-on-ink-muted hover:bg-white/10 hover:text-on-ink"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">{user?.name ?? t.auth.signOut}</span>
        </button>
      </div>

      {user && !user.emailVerified ? (
        <div className="absolute inset-x-0 top-full border-b border-line bg-surface px-4 py-2 text-xs font-semibold text-ink">
          {verifySent ? t.auth.verifyBannerSent : t.auth.verifyBanner}{' '}
          {!verifySent ? (
            <button
              type="button"
              className="underline"
              onClick={() => {
                void api.request('/me/verify-email', { method: 'POST' }).then(() => {
                  setVerifySent(true);
                  void refreshMe();
                });
              }}
            >
              {t.auth.verifyBannerAction}
            </button>
          ) : null}
        </div>
      ) : null}

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.shell.resetDemoConfirm}</DialogTitle>
            <DialogDescription>{t.shell.resetDemoBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo();
                queryClient.clear();
                setResetOpen(false);
                pushToast(t.shell.resetDemo, 'success');
              }}
            >
              {t.shell.resetDemoAction}
            </Button>
            <DialogClose asChild>
              <Button variant="secondary">{t.shell.cancel}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}

/* ── Nav pieces ────────────────────────────────────────── */

function RailLink({ item }: { item: NavItem }) {
  /* The lock is shown only to accounts that do not have the plan. */
  const locked = useIsPro() ? false : Boolean(item.premium);
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'press-sm flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm font-semibold',
          isActive ? 'bg-ink text-on-ink' : 'text-ink-soft hover:bg-surface-sunk hover:text-ink',
        )
      }
    >
      <item.Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{item.label}</span>
      {locked ? (
        <Badge tone="signalSoft" size="sm" className="gap-1">
          <Lock className="h-2.5 w-2.5" />
          {t.premium.badge}
        </Badge>
      ) : item.count ? (
        <Num className="rounded-full bg-current/10 px-1.5 text-2xs font-bold tabular-nums">
          {item.count}
        </Num>
      ) : null}
    </NavLink>
  );
}

function BottomTabs({ items: all }: { items: NavItem[] }) {
  const items = all.filter((item) => !item.secondary);
  return (
    <nav
      aria-label={t.shell.mainNav}
      style={{ zIndex: 'var(--z-sticky)' }}
      className="sticky bottom-0 flex shrink-0 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'relative flex flex-1 flex-col items-center gap-0.5 py-2 text-2xs font-bold transition-colors duration-150',
              isActive ? 'text-ink' : 'text-muted',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span className="relative">
                <item.Icon className="h-5 w-5" />
                {item.count ? (
                  <span className="absolute -top-1 -end-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-alert px-1 text-2xs leading-none font-bold text-white">
                    <Num>{item.count}</Num>
                  </span>
                ) : null}
              </span>
              <span className="truncate">{item.label}</span>
              {isActive ? (
                <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-ink" />
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function TopNav({ items }: { items: NavItem[] }) {
  return (
    <nav
      aria-label={t.shell.mainNav}
      className="hide-scrollbar hidden gap-1 overflow-x-auto border-b border-line px-4 md:flex"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'relative flex items-center gap-2 whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors duration-150',
              'after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
              isActive ? 'text-ink after:bg-ink' : 'text-muted after:bg-transparent hover:text-ink',
            )
          }
        >
          <item.Icon className="h-4 w-4" />
          {item.label}
          {item.count ? (
            <Num className="rounded-full bg-surface-sunk px-1.5 text-2xs font-bold">
              {item.count}
            </Num>
          ) : null}
        </NavLink>
      ))}
    </nav>
  );
}

/** Scroll to top on route change — otherwise deep pages open mid-scroll. */
function useScrollReset(ref: React.RefObject<HTMLElement>) {
  const { pathname } = useLocation();
  React.useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [pathname, ref]);
}

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:rounded-[var(--radius-control)] focus:bg-bg focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
      style={{ zIndex: 'var(--z-tooltip)' }}
    >
      {t.shell.skipToContent}
    </a>
  );
}

/* ── Owner: rail + dense workstation ───────────────────── */

export function OwnerShell() {
  const isDemo = useIsDemo();
  const main = React.useRef<HTMLElement>(null!);
  useScrollReset(main);

  /**
   * Rail badges read from the server, like the screens they point at.
   *
   * They were the last thing left on the fixtures, which made them the most
   * misleading part of the app: a count that disagrees with the page it links
   * to is worse than no count, and it disagreed for every account except the
   * one the fixtures were written for.
   */
  const { data: properties = [] } = useProperties();
  const { data: tickets = [] } = useTickets();
  const { data: seasonal } = useSeasonal();
  const { data: threads } = useThreads();

  const owned = properties.filter((p) => p.scope === 'owner').length;
  const openTickets = tickets.filter(
    (tk) => tk.scope === 'owner' && OPEN_TICKET_STATUSES.includes(tk.status),
  ).length;
  const unread = threads?.totalUnread ?? 0;
  const dueSoon = (seasonal?.tasks ?? []).filter(
    (x) => x.status === 'due' && daysUntil(x.dueDate) <= 45,
  ).length;

  /* The activity area's badge is what is waiting on the owner — the same
     list its overview opens with — plus unread messages, which live there too. */
  const { attention } = usePortfolio();
  const activityCount = attention.length + unread;

  const items: NavItem[] = [
    { to: '/owner', label: t.ownerNav.dashboard, Icon: Gauge, end: true },
    { to: '/owner/properties', label: t.ownerNav.properties, Icon: Home, count: owned },
    { to: '/owner/tickets', label: t.ownerNav.tickets, Icon: Wrench, count: openTickets },
    { to: '/owner/activity', label: t.ownerNav.leads, Icon: Activity, count: activityCount },
    {
      to: '/owner/maintenance',
      label: t.ownerNav.maintenance,
      Icon: CalendarClock,
      count: dueSoon,
    },
    { to: '/owner/contracts', label: t.ownerNav.contracts, Icon: FileSignature },
    { to: '/owner/finance', label: t.ownerNav.finance, Icon: Banknote },
    { to: '/owner/reviews', label: t.ownerNav.reviews, Icon: Star },
    /* Demand data (/owner/market) stays off the nav for now — asked for
       explicitly, and separate from the revenue premium gate below: this one
       is not locked, it is simply not shown yet. The route and screen still
       exist and work if opened directly. */
    ...(isDemo
      ? [{ to: '/owner/revenue', label: t.ownerNav.revenue, Icon: Coins, premium: true } satisfies NavItem]
      : []),
  ];

  /* Bottom nav caps at five: dashboard, portfolio, tickets, leads, maintenance. */
  const mobileItems = items.filter((i) =>
    [
      '/owner',
      '/owner/properties',
      '/owner/tickets',
      '/owner/activity',
      '/owner/maintenance',
    ].includes(i.to),
  );

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <SkipLink />
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label={t.shell.mainNav}
          className="hidden w-56 shrink-0 flex-col gap-0.5 overflow-y-auto border-s border-line bg-surface p-2.5 md:flex"
        >
          {items.map((item) => (
            <RailLink key={item.to} item={item} />
          ))}
        </nav>
        <main ref={main} id="main" className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>
      <AppFooter />
      <BottomTabs items={mobileItems} />
      <Toaster />
    </div>
  );
}

function AppFooter() {
  return (
    <footer className="hidden items-center justify-center gap-4 border-t border-line bg-surface px-4 py-2 text-2xs text-muted md:flex">
      <NavLink to="/contact" className="hover:text-ink hover:underline">
        {t.shell.contact}
      </NavLink>
      <NavLink to="/legal/terms" className="hover:text-ink hover:underline">
        {t.auth.termsLink}
      </NavLink>
      <NavLink to="/legal/privacy" className="hover:text-ink hover:underline">
        {t.auth.privacyLink}
      </NavLink>
      <NavLink to="/account" className="hover:text-ink hover:underline">
        {t.shell.account}
      </NavLink>
    </footer>
  );
}

/* ── Tenant: no rail, five large destinations ──────────── */

export function TenantShell() {
  const { data: tickets = [] } = useTickets();
  const main = React.useRef<HTMLElement>(null!);
  useScrollReset(main);

  const open = tickets.filter(
    (tk) => tk.scope === 'tenant' && OPEN_TICKET_STATUSES.includes(tk.status),
  ).length;

  const items: NavItem[] = [
    { to: '/tenant', label: t.tenantNav.home, Icon: Home, end: true },
    { to: '/tenant/report', label: t.tenantNav.report, Icon: Wrench },
    { to: '/tenant/tickets', label: t.tenantNav.tickets, Icon: ListChecks, count: open },
    { to: '/tenant/documents', label: t.tenantNav.documents, Icon: FileText },
    { to: '/tenant/renewal', label: t.tenantNav.renewal, Icon: CalendarCheck2, secondary: true },
    { to: '/tenant/reviews', label: t.tenantNav.reviews, Icon: Star, secondary: true },
    /* Renting a flat does not stop someone looking for the next one. */
    { to: '/search', label: t.tenantNav.search, Icon: Search },
  ];

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <SkipLink />
      <TopBar />
      <TopNav items={items} />
      <main ref={main} id="main" className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
          <Outlet />
        </div>
      </main>
      <AppFooter />
      <BottomTabs items={items} />
      <Toaster />
    </div>
  );
}

/* ── Seeker: no chrome in the way of the map ───────────── */

export function SeekerShell() {
  const { data: leads = [] } = useLeads();
  const main = React.useRef<HTMLElement>(null!);
  useScrollReset(main);

  const { capabilities } = useAuth();
  const queued = leads.filter((l) => l.scope === 'seeker' && !l.watchOnly).length;

  const items: NavItem[] = [
    { to: '/search', label: t.seekerNav.search, Icon: Search, end: true },
    { to: '/search/queue', label: t.seekerNav.queue, Icon: Send, count: queued },
    { to: '/search/profile', label: t.seekerNav.profile, Icon: Users },
    ...(capabilities?.isTenant ? [{ to: '/tenant', label: t.tenantNav.home, Icon: Home }] : []),
    /* Someone who does not own anything yet still needs a way to start. */
    ...(capabilities && !capabilities.isOwner
      ? [{ to: '/start/owner', label: t.startOwner.nav, Icon: Building2, secondary: true }]
      : []),
  ];

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <SkipLink />
      <TopBar />
      <TopNav items={items} />
      <main ref={main} id="main" className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <AppFooter />
      <BottomTabs items={items} />
      <Toaster />
    </div>
  );
}
