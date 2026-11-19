import React from 'react';

/** Renders `*word*` as an italic accent. Copy stays plain text in lib/. */
export default function EmText({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split('*');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className={className}>{part}</em>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}
