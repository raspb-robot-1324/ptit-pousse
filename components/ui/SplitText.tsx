import React from 'react';

/**
 * Words as spans, rendered by React rather than cut up after hydration.
 *
 * `mask` wraps each word in an overflow mask so a heading can be *set* —
 * every word rising into place behind its own line — when the heading's
 * `[data-reveal]` ancestor gets `.is-in`. `plain` leaves words unmasked for
 * scrubbed reading highlights. `*word*` keeps the site's one emphasis.
 */
export default function SplitText({ text, mode = 'mask' }: { text: string; mode?: 'mask' | 'plain' }) {
  const out: React.ReactNode[] = [];
  let i = 0;
  text.split('*').forEach((chunk, c) => {
    const em = c % 2 === 1;
    chunk.split(/(\s+)/).forEach((run, r) => {
      if (!run) return;
      if (!run.trim()) {
        out.push(' ');
        return;
      }
      const cls = em ? 'w em' : 'w';
      const style = { '--i': i } as React.CSSProperties;
      out.push(
        mode === 'mask' ? (
          <span className="wm" key={`${c}-${r}`}>
            <span className={cls} style={style}>{run}</span>
          </span>
        ) : (
          <span className={cls} key={`${c}-${r}`} style={style}>{run}</span>
        ),
      );
      i += 1;
    });
  });
  return <>{out}</>;
}
