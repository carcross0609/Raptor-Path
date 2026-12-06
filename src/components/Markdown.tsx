import { Fragment, type ReactNode } from 'react';
import { MixedTex, Tex } from './Tex';
import { SourceChip } from './SourceChip';
import type { Fact } from '../types';

/**
 * A deliberately small Markdown renderer for our own course files:
 * headings, paragraphs, lists, tables, **bold**, *italic*, [links](url),
 * $math$, $$display math$$ and {{fact:id}} source chips. No raw HTML.
 */
export function Markdown({ source, facts }: { source: string; facts: Map<string, Fact> }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const inline = (t: string) => <Inline text={t} facts={facts} />;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls =
        level === 1
          ? 'mb-3 text-2xl font-semibold text-ink'
          : level === 2
            ? 'mb-2 mt-6 text-lg font-semibold text-ink'
            : 'mb-2 mt-4 font-semibold text-ink';
      const Tag = (level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3') as 'h1' | 'h2' | 'h3';
      out.push(
        <Tag key={key++} className={cls}>
          {inline(h[2])}
        </Tag>,
      );
      i++;
      continue;
    }
    if (line.trim().startsWith('$$')) {
      out.push(
        <div key={key++} className="my-3 overflow-x-auto">
          <Tex tex={line.trim().replace(/^\$\$|\$\$$/g, '')} display />
        </div>,
      );
      i++;
      continue;
    }
    if (line.trim().startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{3,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={key++} className="my-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {head.map((c, j) => (
                  <th key={j} scope="col" className="px-2 py-1.5 font-semibold text-ink">
                    {inline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="border-b border-line/60">
                  {r.map((c, j) => (
                    <td key={j} className="px-2 py-1.5 text-ink">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const listRe = /^\s*(-|\d+\.)\s+(.*)$/;
    if (listRe.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && listRe.test(lines[i])) {
        items.push(listRe.exec(lines[i])![2]);
        i++;
      }
      const ListTag = ordered ? 'ol' : 'ul';
      out.push(
        <ListTag
          key={key++}
          className={`my-2 space-y-1 pl-6 text-ink ${ordered ? 'list-decimal' : 'list-disc'}`}
        >
          {items.map((it, j) => (
            <li key={j}>{inline(it)}</li>
          ))}
        </ListTag>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|\||\s*(-|\d+\.)\s|\$\$)/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(
      <p key={key++} className="my-2 leading-relaxed text-ink">
        {inline(para.join(' '))}
      </p>,
    );
  }
  return <div className="max-w-none">{out}</div>;
}

function Inline({ text, facts }: { text: string; facts: Map<string, Fact> }) {
  // Inline math must open with a non-digit, so prices like "$18,000" stay plain text.
  const tokens = text.split(
    /(\{\{fact:[a-z0-9-]+\}\}|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|\$(?![\d\s])[^$]+\$)/g,
  );
  return (
    <>
      {tokens.map((t, i) => {
        const fact = /^\{\{fact:([a-z0-9-]+)\}\}$/.exec(t);
        if (fact) {
          const f = facts.get(fact[1]);
          return f ? <SourceChip key={i} fact={f} /> : null;
        }
        if (/^\*\*[^*]+\*\*$/.test(t)) return <strong key={i}>{t.slice(2, -2)}</strong>;
        if (/^\*[^*]+\*$/.test(t)) return <em key={i}>{t.slice(1, -1)}</em>;
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(t);
        if (link)
          return (
            <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-accent underline">
              {link[1]}
            </a>
          );
        if (/^\$(?![\d\s])[^$]+\$$/.test(t)) return <MixedTex key={i} text={t} />;
        return <Fragment key={i}>{t}</Fragment>;
      })}
    </>
  );
}
