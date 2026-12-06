import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { COURSE_MODULES } from '../content/modules';
import { Markdown } from '../components/Markdown';
import { Button, Card, cx, PageHeader, ProgressBar } from '../components/ui';
import { useKv } from '../hooks';

export default function Course() {
  const { moduleId } = useParams();
  const module = COURSE_MODULES.find((m) => m.id === moduleId) ?? COURSE_MODULES[0];
  const facts = useLiveQuery(() => db.facts.toArray(), []);
  const factMap = useMemo(() => new Map((facts ?? []).map((f) => [f.id, f])), [facts]);
  const [read, setRead] = useKv<string[]>('courseRead', []);
  const [scroll, setScroll] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScroll(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [module.id]);

  // Braces matter: newer browsers return a Promise from scrollTo, and an effect may only return a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [module.id]);

  const isRead = read.includes(module.id);
  const toggleRead = () => setRead(isRead ? read.filter((r) => r !== module.id) : [...read, module.id]);
  const idx = COURSE_MODULES.indexOf(module);
  const next = COURSE_MODULES[idx + 1];
  const prev = COURSE_MODULES[idx - 1];

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[45]">
        <ProgressBar value={scroll} label="Reading progress" />
      </div>
      <PageHeader title="Course" subtitle={`${read.length} of ${COURSE_MODULES.length} modules read`} />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Course modules" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {COURSE_MODULES.map((m) => (
              <li key={m.id} className="shrink-0">
                <Link
                  to={`/course/${m.id}`}
                  aria-current={m.id === module.id ? 'page' : undefined}
                  className={cx(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                    m.id === module.id
                      ? 'bg-panel2 font-medium text-accent'
                      : 'text-muted hover:bg-panel2 hover:text-ink',
                  )}
                >
                  <span className="font-mono text-xs">{String(m.number).padStart(2, '0')}</span>
                  <span className="whitespace-nowrap lg:whitespace-normal">{m.title}</span>
                  {read.includes(m.id) && (
                    <span className="ml-auto text-ok" aria-label="read">
                      ✓
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <Card as="article">
          <Markdown source={module.body} facts={factMap} />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Button variant={isRead ? 'secondary' : 'primary'} onClick={toggleRead} aria-pressed={isRead}>
              {isRead ? '✓ Read (mark unread)' : 'Mark as read'}
            </Button>
            <div className="flex gap-2">
              {prev && (
                <Link className="text-sm text-accent underline" to={`/course/${prev.id}`}>
                  ← {prev.title}
                </Link>
              )}
              {next && (
                <Link className="text-sm text-accent underline" to={`/course/${next.id}`}>
                  {next.title} →
                </Link>
              )}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
