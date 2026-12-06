import {
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { useLocation } from 'react-router-dom';
import { MaskedLines, useReveal } from './motion';
import { navFor } from './nav';

export function cx(...c: (string | false | null | undefined)[]): string {
  return c.filter(Boolean).join(' ');
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  const { pathname } = useLocation();
  const nav = navFor(pathname);
  return (
    <header className="mb-10 border-b border-line pb-6 pt-4 md:mb-12 md:pt-10">
      <p className="eyebrow mb-5 flex items-center gap-3 text-muted">
        <span className="font-mono text-accent">{String((nav?.index ?? 0) + 1).padStart(2, '0')}</span>
        <span aria-hidden="true" className="h-px w-8 bg-line" />
        <span>{nav?.item.group ?? 'Raptor Path'}</span>
      </p>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <h1 className="display text-[2.75rem] text-ink sm:text-6xl lg:text-7xl">
            <MaskedLines lines={[title]} />
          </h1>
          {subtitle && <p className="page-in mt-5 max-w-2xl text-base text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="page-in flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({
  title,
  children,
  className,
  actions,
  as: As = 'section',
  titleId,
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
  as?: 'section' | 'div' | 'article';
  titleId?: string;
}) {
  const autoId = useId();
  const id = titleId ?? autoId;
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <As
      // @ts-expect-error -- section, div and article all accept an HTMLElement ref
      ref={ref}
      className={cx('rounded-xl border border-line bg-panel p-5', className)}
      aria-labelledby={title ? id : undefined}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && (
            <h2 id={id} className="eyebrow flex items-center gap-2 text-muted">
              <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-accent" />
              {title}
            </h2>
          )}
          {actions}
        </div>
      )}
      {children}
    </As>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium tracking-tight transition-colors duration-300 ease-out disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'px-2.5 py-1 text-sm' : 'px-4 py-2.5 text-sm',
        variant === 'primary' && 'bg-accent text-accentInk hover:bg-ink hover:text-bg',
        variant === 'secondary' && 'border border-line bg-transparent text-ink hover:border-ink',
        variant === 'ghost' && 'text-ink hover:bg-panel2',
        variant === 'danger' && 'bg-danger text-bg hover:bg-ink hover:text-bg',
        className,
      )}
    />
  );
}

const inputCls =
  'w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-accent';

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function TextInput({
  label,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => <input id={id} {...props} className={inputCls} />}
    </Field>
  );
}

export function TextArea({
  label,
  hint,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => <textarea id={id} rows={3} {...props} className={inputCls} />}
    </Field>
  );
}

export function Select({
  label,
  options,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { value: string; label: string }[] }) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <select id={id} {...props} className={inputCls}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {description && <p className="text-xs text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative h-6 w-11 shrink-0 rounded-full border border-line transition-colors',
          checked ? 'bg-accent' : 'bg-panel2',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all',
            checked ? 'left-6' : 'left-1',
          )}
        />
      </button>
    </div>
  );
}

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'accent' | 'warn' | 'danger' | 'ok';
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]',
        tone === 'neutral' && 'border-line text-muted',
        tone === 'accent' && 'border-accent/50 text-accent',
        tone === 'warn' && 'border-warn/60 text-warn',
        tone === 'danger' && 'border-danger/60 text-danger',
        tone === 'ok' && 'border-ok/60 text-ok',
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'accent',
}: {
  value: number;
  max?: number;
  label: string;
  tone?: 'accent' | 'warn' | 'ok';
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value * 10) / 10}
      className="h-1 w-full overflow-hidden bg-panel2"
    >
      <div
        className={cx(
          'h-full transition-[width] duration-1000 ease-expo',
          tone === 'accent' && 'bg-accent',
          tone === 'warn' && 'bg-warn',
          tone === 'ok' && 'bg-ok',
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line p-6 text-center">
      <p className="font-medium text-ink">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    onChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          id={`tab-${t.id}`}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          aria-controls={`panel-${t.id}`}
          tabIndex={value === t.id ? 0 : -1}
          onKeyDown={(e) => onKey(e, i)}
          onClick={() => onChange(t.id)}
          className={cx(
            '-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium',
            'transition-colors duration-300',
            value === t.id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`}>
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: 'warn' | 'danger' | 'ok';
}) {
  return (
    <div className="rounded-lg border border-line bg-panel2 p-3">
      <div className="eyebrow text-muted">{label}</div>
      <div
        className={cx(
          'mt-2 font-mono text-2xl font-medium tracking-tight',
          tone === 'warn'
            ? 'text-warn'
            : tone === 'danger'
              ? 'text-danger'
              : tone === 'ok'
                ? 'text-ok'
                : 'text-ink',
        )}
      >
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
}

/** Wraps a chart with an accessible name and a text summary for screen readers. */
export function ChartFrame({
  label,
  summary,
  children,
  height = 220,
}: {
  label: string;
  summary?: string;
  children: ReactNode;
  height?: number;
}) {
  return (
    <figure
      role="img"
      aria-label={summary ? `${label}. ${summary}` : label}
      className="w-full"
      style={{ height }}
    >
      {children}
    </figure>
  );
}
