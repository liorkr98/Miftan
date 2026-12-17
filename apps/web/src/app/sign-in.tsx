import * as React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ApiError, APP_NAME, t } from '@miftan/shared';
import { useAuth } from '@/api/auth';
import { homeFor } from './guard';
import { rolesFor } from './role-switcher';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { LogIn } from 'lucide-react';
import { Wordmark } from '@/components/shared/wordmark';
import { useDemoSignIn } from '@/lib/demo';

/**
 * Seeded accounts, so the three sides of the product are one click apart.
 *
 * The first three hold exactly one relationship each, which is what real
 * accounts look like. The last holds all three at once — nobody both lets a
 * flat and rents one, but walking someone through the product without it means
 * signing out twice and losing the thread each time.
 */
const DEMO_ACCOUNTS = [
  { role: t.roles.owner, email: 'ran@demo.baalabait.invalid', name: 'רן אלמוג', hint: t.roles.ownerHint },
  { role: t.roles.tenant, email: 'michal.stern@demo.baalabait.invalid', name: 'מיכל שטרן', hint: null },
  { role: t.roles.seeker, email: 'tal.aviram@demo.baalabait.invalid', name: 'טל אבירם', hint: null },
  { role: t.roles.all, email: 'dana@demo.baalabait.invalid', name: 'דנה לוי', hint: t.roles.allHint },
];
const DEMO_PASSWORD = 'miftan-dev-2026';

/**
 * The people on the other side of דנה's scenarios (see the API's
 * seed-scenarios.ts), so each flow can be walked from both ends.
 */
const SCENARIO_ACCOUNTS = [
  { email: 'daniel.cohen@demo.baalabait.invalid', name: 'דניאל כהן', hint: t.auth.scenarios.daniel },
  { email: 'alon.mizrahi@demo.baalabait.invalid', name: 'אלון מזרחי', hint: t.auth.scenarios.alon },
  { email: 'michal.rosen@demo.baalabait.invalid', name: 'מיכל רוזן', hint: t.auth.scenarios.michal },
  { email: 'omri.katz@demo.baalabait.invalid', name: 'עמרי כץ', hint: t.auth.scenarios.omri },
  { email: 's3@demo.baalabait.invalid', name: 'מאיה דהן', hint: t.auth.scenarios.maya },
  { email: 'p07@demo.baalabait.invalid', name: 'אור עמר', hint: t.auth.scenarios.watcher },
];

export function SignIn() {
  const { signIn, user, capabilities, restoring } = useAuth();
  const location = useLocation();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const demoSignIn = useDemoSignIn();

  const submit = async (withEmail = email, withPassword = password) => {
    setBusy(true);
    setError(null);
    try {
      await signIn(withEmail, withPassword);
    } catch (err) {
      /* The server sends a code, never a sentence — this is where it becomes
         Hebrew, which is what keeps the i18n seam intact. */
      const code = err instanceof ApiError ? err.code : 'offline';
      setError(t.auth.error[code as keyof typeof t.auth.error] ?? t.auth.error.internal);
    } finally {
      setBusy(false);
    }
  };

  /* Signing in has to move you somewhere. This page sits outside the guard —
     it has to, or you could never reach it — so the redirect belongs here. */
  if (user && !restoring) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? homeFor(rolesFor(capabilities))} replace />;
  }

  return (
    <div className="min-h-dvh bg-surface">
      <header className="flex h-14 items-center bg-ink px-4 sm:px-8">
        <Link to="/" aria-label={APP_NAME} className="flex min-h-11 items-center">
          <Wordmark onInk size="md" />
        </Link>
      </header>
      <div className="mx-auto grid max-w-5xl items-start gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[1.15fr_24rem] lg:gap-16 lg:py-16">
        <div className="max-w-md">
          <h1 className="text-3xl font-extrabold leading-[1.15] tracking-[-0.02em] text-ink">
            {t.landing.headline}
          </h1>
          <p className="mt-4 text-base leading-7 text-ink-soft">{t.landing.lede}</p>
        </div>

        <div>
        <form
          className="space-y-4 rounded-[var(--radius-panel)] border border-line bg-bg p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <h2 className="text-sm font-bold text-ink">{t.auth.title}</h2>

          <Field label={t.auth.email} htmlFor="email">
            <Input
              id="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field label={t.auth.password} htmlFor="password">
            <Input
              id="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          {error ? (
            <p
              role="alert"
              className="rounded-[var(--radius-control)] border border-alert/30 bg-alert-soft px-3 py-2 text-xs font-semibold text-alert-deep"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" loading={busy}>
            {t.auth.signIn}
            <LogIn className="h-4 w-4" />
          </Button>

          <p className="mt-3 text-center text-xs text-muted">
            <Link to="/forgot" className="font-bold text-ink underline-offset-2 hover:underline">
              {t.auth.forgot}
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-muted">
            {t.auth.noAccount}{' '}
            <Link to="/sign-up" className="font-bold text-ink underline-offset-2 hover:underline">
              {t.auth.createOne}
            </Link>
          </p>
        </form>

        {demoSignIn ? (
          <section className="mt-5">
            <h2 className="text-xs font-bold text-ink">{t.auth.demoTitle}</h2>
            <p className="mb-2 text-2xs text-muted">{t.auth.demoHint}</p>
            <div className="grid gap-1.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(DEMO_PASSWORD);
                    void submit(account.email, DEMO_PASSWORD);
                  }}
                  className={cn(
                    'press-sm flex flex-col gap-0.5 rounded-[var(--radius-control)] border bg-bg px-3 py-2 text-start',
                    'hover:border-line-strong',
                    /* The all-roles account is the odd one out, so it looks it
                       rather than hiding among three that behave differently. */
                    account.hint ? 'border-accent' : 'border-line',
                  )}
                >
                  <span className="flex w-full items-center gap-3">
                    <span className="text-xs font-bold text-ink">{account.role}</span>
                    <span className="text-2xs text-muted">{account.name}</span>
                    <span dir="ltr" className="ms-auto text-2xs text-muted">
                      {account.email}
                    </span>
                  </span>
                  {account.hint ? (
                    <span className="text-2xs text-muted">{account.hint}</span>
                  ) : null}
                </button>
              ))}
            </div>

            <details className="mt-3 rounded-[var(--radius-control)] border border-line bg-bg">
              <summary className="cursor-pointer px-3 py-2 text-xs font-bold text-ink">{t.auth.scenariosTitle}</summary>
              <p className="px-3 text-2xs leading-5 text-muted">{t.auth.scenariosHint}</p>
              <div className="grid gap-1 p-2">
                {SCENARIO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEmail(account.email);
                      setPassword(DEMO_PASSWORD);
                      void submit(account.email, DEMO_PASSWORD);
                    }}
                    className="press-sm flex flex-col gap-0.5 rounded-[var(--radius-control)] px-2.5 py-2 text-start hover:bg-surface"
                  >
                    <span className="text-xs font-bold text-ink">{account.name}</span>
                    <span className="text-2xs text-muted">{account.hint}</span>
                  </button>
                ))}
              </div>
            </details>
          </section>
        ) : null}
        </div>
      </div>
    </div>
  );
}
