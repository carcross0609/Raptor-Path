import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSettings } from '../hooks';
import { RouteBar } from './motion';
import { NAV, NAV_GROUPS, navFor } from './nav';
import { cx } from './ui';

export { NAV };

const icon = (d: string) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="square"
    strokeLinejoin="miter"
  >
    <path d={d} />
  </svg>
);

const MOBILE_TABS: { to: string; label: string; icon: ReactNode }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: icon('M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z') },
  {
    to: '/practice',
    label: 'Practice',
    icon: icon('M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'),
  },
  { to: '/logs', label: 'Logs', icon: icon('M5 4h14v16H5zM9 9h6M9 13h6M9 17h3') },
  { to: '/timeline', label: 'Timeline', icon: icon('M3 12h18M7 8v8M12 6v12M17 9v6') },
];

/** Original mark: a swept delta planform. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className} fill="currentColor">
      <path d="M16 3 L29 27 L16 21.5 L3 27 Z" />
      <path d="M16 3 L16 21.5" stroke="rgb(var(--bg))" strokeWidth="1.2" />
    </svg>
  );
}

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-ink" aria-label="Raptor Path home">
      <Mark className="h-5 w-5" />
      <span className="text-[15px] font-semibold uppercase tracking-[0.14em]">Raptor Path</span>
    </Link>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const [settings, update] = useSettings();
  const dark = settings.theme === 'dark';
  return (
    <button
      type="button"
      onClick={() => update({ theme: dark ? 'light' : 'dark' })}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cx('eyebrow sweep text-ink', className)}
    >
      {dark ? 'Light' : 'Dark'}
    </button>
  );
}

/** Tracks scroll so the bar can go solid after the hero and tuck away while scrolling down. */
function useScrollState() {
  const [state, setState] = useState({ atTop: true, hidden: false });
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const goingDown = y > last + 4;
        const goingUp = y < last - 4;
        setState((s) => {
          const hidden = y > 160 && (goingDown ? true : goingUp ? false : s.hidden);
          const atTop = y < 8;
          return hidden === s.hidden && atTop === s.atTop ? s : { atTop, hidden };
        });
        last = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return state;
}

function Menu({ onClose }: { onClose: () => void }) {
  const firstLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  let n = 0;
  return (
    <div
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="menu-in theme-dark fixed inset-0 z-50 flex flex-col overflow-y-auto px-5 pb-8 lg:px-10"
    >
      <div className="flex h-16 shrink-0 items-center justify-between">
        <Wordmark />
        <button type="button" onClick={onClose} className="eyebrow sweep text-ink">
          Close <span aria-hidden="true">×</span>
        </button>
      </div>
      <nav aria-label="All pages" className="mt-10 grid flex-1 gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
        {NAV_GROUPS.map((g) => (
          <div key={g}>
            <p className="eyebrow mb-5 border-b border-line pb-3 text-muted">{g}</p>
            <ul className="space-y-2">
              {NAV.filter((i) => i.group === g).map((i) => {
                const d = n++;
                return (
                  <li
                    key={i.to}
                    className="menu-item"
                    style={{ '--d': `${120 + d * 45}ms` } as CSSProperties}
                  >
                    <NavLink
                      ref={d === 0 ? firstLink : undefined}
                      to={i.to}
                      end={i.to === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cx(
                          'nudge group flex items-baseline gap-3 text-3xl font-medium tracking-tight transition-colors duration-300 lg:text-4xl',
                          isActive ? 'text-accent' : 'text-ink hover:text-accent',
                        )
                      }
                    >
                      <span className="font-mono text-xs text-muted">
                        {String(NAV.indexOf(i) + 1).padStart(2, '0')}
                      </span>
                      {i.label}
                      <span
                        aria-hidden="true"
                        className="arrow text-lg text-muted opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        →
                      </span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-muted">
        <p className="eyebrow">Local-first · No tracking · Works offline</p>
        <ThemeToggle />
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="theme-dark mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-10">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm text-muted">
            A personal flight plan from high school to the flight line. Everything stays on this device.
          </p>
        </div>
        {NAV_GROUPS.map((g) => (
          <div key={g}>
            <p className="eyebrow mb-4 text-muted">{g}</p>
            <ul className="space-y-1.5 text-sm">
              {NAV.filter((i) => i.group === g).map((i) => (
                <li key={i.to}>
                  <Link to={i.to} className="sweep text-ink">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-line px-5 py-5 text-muted lg:px-10">
        <p className="eyebrow">Raptor Path · Personal training tool</p>
        <p className="eyebrow">Not affiliated with the U.S. Air Force or AFROTC</p>
      </div>
      <div aria-hidden="true" className="overflow-hidden px-5 lg:px-10">
        {/* Decorative wordmark drawn as generated content so it isn't read or audited as text. */}
        <div className="footer-word display -mb-[0.18em] select-none whitespace-nowrap text-[17vw] text-panel2 lg:text-[14.5vw]" />
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [settings] = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const { atTop, hidden } = useScrollState();
  const overHero = location.pathname === '/' && atTop;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem('rp-theme', settings.theme);
    } catch {
      /* ignore */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', settings.theme === 'dark' ? '#010101' : '#f1f0ea');
  }, [settings.theme]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
    const title = navFor(location.pathname)?.item.label;
    document.title = title ? `${title} · Raptor Path` : 'Raptor Path';
  }, [location.pathname]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current?.focus();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <RouteBar routeKey={location.pathname} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:bg-accent focus:px-3 focus:py-2 focus:text-accentInk"
      >
        Skip to content
      </a>

      <header
        className={cx(
          'fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color] duration-500 ease-expo',
          overHero
            ? 'theme-dark border-b border-transparent !bg-transparent'
            : 'border-b border-line bg-bg/85 backdrop-blur-md',
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-10">
          <Wordmark />
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {NAV.filter((n) => n.primary).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  cx('sweep text-[15px]', isActive ? 'text-ink' : 'text-ink/75 hover:text-ink')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-6">
            <ThemeToggle className="hidden sm:inline" />
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen(true)}
              className="eyebrow nudge flex items-center gap-1.5 text-ink"
            >
              Menu{' '}
              <span aria-hidden="true" className="arrow text-sm leading-none">
                +
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && <Menu onClose={closeMenu} />}

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-5 pb-10 pt-16 lg:px-10">
        <div key={location.pathname} className="page-in">
          {children}
        </div>
      </main>

      <Footer />
      <div className="h-16 lg:hidden" aria-hidden="true" />

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Primary"
        className="theme-dark fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {MOBILE_TABS.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) =>
              cx(
                'flex flex-col items-center gap-1 py-2 text-[10px] font-medium uppercase tracking-[0.08em]',
                isActive ? 'text-accent' : 'text-muted',
              )
            }
          >
            {n.icon}
            {n.label}
          </NavLink>
        ))}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen(true)}
          className="flex flex-col items-center gap-1 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted"
        >
          {icon('M4 7h16M4 12h16M4 17h16')}
          Menu
        </button>
      </nav>
    </div>
  );
}
