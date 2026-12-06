import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SourceChip, isStale } from '../components/SourceChip';
import { SEED_FACTS } from '../content/facts';
import type { Fact } from '../types';

const fact: Fact = {
  id: 't',
  module: 'do-now',
  statement: 'Test statement.',
  sourceTitle: 'Test Source',
  sourceUrl: 'https://example.org/source',
  verifiedOn: '2026-12-05',
  reverifyBy: '2027-06-05',
  confidence: 'official',
  caveat: 'Check again.',
};

describe('SourceChip', () => {
  it('flags a fact as stale only after its re-verify date', () => {
    expect(isStale(fact, '2027-06-05')).toBe(false);
    expect(isStale(fact, '2027-06-06')).toBe(true);
  });

  it('opens a popover with the source link, dates and caveat', async () => {
    render(<SourceChip fact={fact} />);
    const chip = screen.getByRole('button', { name: /Source: Test Source/ });
    expect(chip).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(chip);
    expect(chip).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Open source' })).toHaveAttribute('href', fact.sourceUrl);
    expect(screen.getByText(/Caveat: Check again/)).toBeInTheDocument();
  });

  it('labels stale facts for screen readers', () => {
    render(<SourceChip fact={{ ...fact, reverifyBy: '2000-01-01' }} />);
    expect(screen.getByRole('button', { name: /needs re-verification/ })).toHaveTextContent('stale');
  });
});

describe('seeded facts', () => {
  it('every fact has a source URL, a verified date and a later re-verify date', () => {
    for (const f of SEED_FACTS) {
      expect(f.sourceUrl).toMatch(/^https:\/\//);
      expect(f.verifiedOn < f.reverifyBy).toBe(true);
    }
  });
});
