import { useState } from 'react';
import type { Fact } from '../types';
import { formatDate, todayISO } from '../lib/dates';
import { cx } from './ui';

export function isStale(fact: Fact, today: string = todayISO()): boolean {
  return fact.reverifyBy < today;
}

export const CONFIDENCE_LABEL = {
  official: 'Official',
  university: 'University',
  secondary: 'Secondary',
} as const;

/** A small source chip. Click or press Enter to see the source, dates and caveat. */
export function SourceChip({ fact }: { fact: Fact }) {
  const [open, setOpen] = useState(false);
  const stale = isStale(fact);
  return (
    <span className="relative inline-block align-baseline">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Source: ${fact.sourceTitle}${stale ? ' (needs re-verification)' : ''}`}
        className={cx(
          'mx-0.5 inline-flex items-center gap-1 rounded-full border px-1.5 py-0 text-[11px] font-medium leading-5',
          stale ? 'border-warn/60 text-warn' : 'border-accent/40 text-accent',
        )}
      >
        <svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
          <path d="M6.5 3a3.5 3.5 0 0 0 0 7h1v-1.5h-1a2 2 0 1 1 0-4h3a2 2 0 0 1 1.9 1.4l1.4-.5A3.5 3.5 0 0 0 9.5 3h-3Zm3 3h-1v1.5h1a2 2 0 1 1 0 4h-3a2 2 0 0 1-1.9-1.4l-1.4.5A3.5 3.5 0 0 0 6.5 13h3a3.5 3.5 0 0 0 0-7Z" />
        </svg>
        {stale ? 'stale' : CONFIDENCE_LABEL[fact.confidence].toLowerCase()}
      </button>
      {open && (
        <span
          role="note"
          className="absolute left-0 top-6 z-20 block w-72 rounded-lg border border-line bg-panel p-3 text-left text-xs text-ink shadow-xl"
        >
          <span className="block font-medium">{fact.sourceTitle}</span>
          <a
            href={fact.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block break-all text-accent underline"
          >
            Open source
          </a>
          <span className="mt-1 block text-muted">
            Verified {formatDate(fact.verifiedOn)} · re-verify by {formatDate(fact.reverifyBy)}
          </span>
          {fact.caveat && <span className="mt-1 block text-warn">Caveat: {fact.caveat}</span>}
        </span>
      )}
    </span>
  );
}
