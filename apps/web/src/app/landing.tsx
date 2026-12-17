import * as React from 'react';
import { Link } from 'react-router-dom';
import { addMonths } from 'date-fns';
import { APP_NAME, LEGAL_PAGES, t, type TrackRow } from '@miftan/shared';
import { DepartureTrack } from '@/components/shared/departure-track';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowLeft, Scale, ShieldCheck, Sigma } from 'lucide-react';
import { Wordmark } from '@/components/shared/wordmark';

/**
 * The page before sign-in.
 *
 * It says one thing: every apartment has a date. Then it shows that, with the
 * same departures board the product uses. Amber stays on the dates. The page
 * has no decorative grid, no pulsing dot, and no row of icon cards.
 */

const iso = (d: Date) => d.toISOString().slice(0, 10);

function sampleRows(): TrackRow[] {
  const today = new Date();
  const b = t.landing.board;
  const row = (
    id: keyof typeof b,
    tone: TrackRow['tone'],
    confidence: TrackRow['confidence'],
    rent: number,
    monthsAhead?: number,
  ): TrackRow => ({
    id,
    property_id: id,
    label: b[id].label,
    sublabel: b[id].sublabel,
    from: iso(today),
    until: monthsAhead === undefined ? undefined : iso(addMonths(today, monthsAhead)),
    tone,
    confidence,
    meta: String(rent),
  });

  /* Ordered like a departures list: free now, then by date, then the flat
     whose tenant is staying — occupied, with no departure in sight. */
  return [
    row('r3', 'open', 'confirmed', 4300),
    row('r1', 'signal', 'confirmed', 6800, 2),
    row('r2', 'signal', 'likely', 5900, 4),
    row('r4', 'signal', 'confirmed', 8200, 9),
    row('r5', 'live', 'confirmed', 7400),
  ];
}

const PRINCIPLE_ICONS = { privacy: ShieldCheck, fair: Scale, honest: Sigma } as const;

export function Landing() {
  const rows = React.useMemo(() => sampleRows(), []);

  return (
    <div className="min-h-dvh bg-surface text-ink">
      {/* ── Top bar ─────────────────────────────────────── */}
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-8">
        <Link to="/" aria-label={APP_NAME} className="flex min-h-11 items-center">
          <Wordmark size="md" />
        </Link>
        <nav className="ms-auto flex items-center gap-1.5">
          <Button asChild variant="quiet" size="sm">
            <Link to="/pricing">{t.pricing.nav}</Link>
          </Button>
          <Button asChild variant="quiet" size="sm">
            <Link to="/sign-in">{t.landing.signIn}</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/sign-up">{t.landing.signUp}</Link>
          </Button>
        </nav>
      </header>

      <main>
        {/* The sentence, then the board. One screen's worth, start-aligned. */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-16">
          <div className="max-w-2xl">
            <h1 className="text-[2.35rem] font-extrabold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3.25rem]">
              {t.landing.headline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ink-soft">{t.landing.lede}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/sign-up">
                  {t.landing.primaryCta}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="quiet">
                <Link to="/sign-in">{t.landing.secondaryCta}</Link>
              </Button>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="mb-3 text-sm font-bold text-ink">{t.landing.boardTitle}</h2>
            <DepartureTrack rows={rows} months={12} showRent />
            <p className="mt-3 text-2xs text-muted">{t.landing.boardCaption}</p>
          </div>
        </section>

        {/* Three people, as a list. Not three matching cards with an icon. */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
            <div className="max-w-xl">
              <h2 className="text-[1.75rem] font-extrabold leading-tight text-ink sm:text-[2.05rem]">
                {t.landing.rolesTitle}
              </h2>
              <p className="mt-3 text-base leading-7 text-ink-soft">{t.landing.rolesLede}</p>
            </div>
            <div className="mt-10 divide-y divide-line border-y border-line">
              {(['owner', 'tenant', 'seeker'] as const).map((key) => {
                const role = t.landing.roles[key];
                return (
                  <article key={key} className="grid gap-3 py-7 md:grid-cols-[14rem_1fr_1.1fr] md:items-start md:gap-10">
                    <h3 className="text-xl font-extrabold text-ink">{role.title}</h3>
                    <p className="text-sm leading-6 text-ink-soft">{role.body}</p>
                    <ul className="space-y-1.5">
                      {role.points.map((point) => (
                        <li key={point} className="text-sm text-ink">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-bg">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
            <h2 className="text-sm font-bold text-muted">{t.landing.principlesTitle}</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              {(['privacy', 'fair', 'honest'] as const).map((key, i) => {
                const item = t.landing.principles[key];
                const Icon = PRINCIPLE_ICONS[key];
                return (
                  <div
                    key={key}
                    className={cn('flex gap-4', i > 0 && 'sm:border-s sm:border-line sm:ps-8')}
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
                    <div>
                      <h3 className="text-base font-bold text-ink">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink-soft">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Close ─────────────────────────────────────── */}
        <section className="bg-ink">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
            <h2 className="max-w-xl text-[1.75rem] font-extrabold leading-tight text-on-ink sm:text-[2.4rem]">
              {t.landing.closingTitle}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-on-ink-muted">{t.landing.closingBody}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/sign-up"
                className="press inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-bg px-6 text-base font-bold text-ink transition-colors duration-150 hover:bg-surface"
              >
                {t.landing.primaryCta}
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/sign-in"
                className="inline-flex h-12 items-center rounded-[var(--radius-control)] px-5 text-base font-semibold text-on-ink-muted transition-colors duration-150 hover:text-on-ink"
              >
                {t.landing.secondaryCta}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 sm:px-8">
        {/* min-h-11 is hit area, not spacing: at 19px tall these were the
            smallest tap targets on the page — the accessibility statement
            among them. */}
        <nav className="flex flex-wrap items-center justify-center gap-x-5 text-xs text-muted">
          {LEGAL_PAGES.map((page) => (
            <Link
              key={page.id}
              to={`/legal/${page.id}`}
              className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
            >
              {page.title}
            </Link>
          ))}
        </nav>
        <p className="mt-4 text-center text-2xs text-muted">{t.landing.footer}</p>
      </footer>
    </div>
  );
}
