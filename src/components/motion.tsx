import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        // Items that enter together stagger left to right.
        const x = e.boundingClientRect.left / Math.max(1, window.innerWidth);
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', `${Math.round(Math.max(0, x) * 180)}ms`);
        }
        el.classList.add('is-in');
        observer?.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
  );
  return observer;
}

/**
 * Adds an entrance motion to an element, played the first time it scrolls into view.
 * `cls` picks the motion: `reveal` (fade and rise), `wipe` (clip open), `draw` (rules draw in).
 */
export function useReveal<T extends HTMLElement>(ref: RefObject<T | null>, cls = 'reveal'): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add(cls);
    const io = getObserver();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!io || reduce) {
      el.classList.add('is-in');
      return;
    }
    io.observe(el);
    return () => io.unobserve(el);
  }, [ref, cls]);
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Writes the element's scroll progress (0 to 1) to the CSS variable `--p`, once per frame while scrolling.
 * `exit`: how far the element has scrolled up past the top of the viewport (for a hero).
 * `pin`: progress through a tall section whose child is `position: sticky` (for pinned scenes).
 */
export function useScrollProgress<T extends HTMLElement>(
  ref: RefObject<T | null>,
  mode: 'exit' | 'pin',
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.setProperty('--p', mode === 'pin' ? '1' : '0');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p =
        mode === 'exit'
          ? -r.top / Math.max(1, r.height)
          : -r.top / Math.max(1, r.height - window.innerHeight);
      el.style.setProperty('--p', clamp01(p).toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ref, mode]);
}

/**
 * A number that counts up from zero the first time it scrolls into view.
 * Until then it shows the final value, so it is always correct even if never seen.
 */
export function CountUp({
  value,
  decimals = 0,
  duration = 1400,
}: {
  value: number;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = value.toFixed(decimals);
    if (played.current || !('IntersectionObserver' in window) || prefersReducedMotion()) return;
    let frame = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        played.current = true;
        const start = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - start) / duration);
          const eased = k === 1 ? 1 : 1 - Math.pow(2, -10 * k); // ease-out-expo
          el.textContent = (value * eased).toFixed(decimals);
          if (k < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, decimals, duration]);
  return <span ref={ref}>{value.toFixed(decimals)}</span>;
}

export function Reveal({
  children,
  className,
  delay,
  motion = 'reveal',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** `reveal` fades and rises; `wipe` clips open from a narrow window. */
  motion?: 'reveal' | 'wipe';
}) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, motion);
  const style = delay !== undefined ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined;
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/** A display heading whose lines slide up out of a mask, one after another. */
export function MaskedLines({
  lines,
  className,
  step = 90,
}: {
  lines: ReactNode[];
  className?: string;
  step?: number;
}) {
  return (
    <span className={className ? `block ${className}` : 'block'}>
      {lines.map((l, i) => (
        <span key={i} className="line-mask">
          <span style={{ '--line-delay': `${i * step}ms` } as CSSProperties}>{l}</span>
        </span>
      ))}
    </span>
  );
}

/** Thin accent bar that sweeps across the top edge on each route change. */
export function RouteBar({ routeKey }: { routeKey: string }) {
  return <div key={routeKey} className="route-bar" aria-hidden="true" />;
}
