import React from 'react';

/**
 * Renders `*word*` as the one emphasized style the site has. Copy stays plain
 * text in lib/product-data.ts, so it can be edited without touching markup.
 */
export default function Statement({ text }: { text: string }) {
  const parts = text.split('*');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="em">{part}</span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}
