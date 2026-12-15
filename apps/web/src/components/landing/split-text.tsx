import type { CSSProperties, ElementType, ReactNode } from 'react';

interface SplitTextProps {
  text: string;
  /** Words or characters. Characters suit short lines only. */
  by?: 'word' | 'char';
  as?: ElementType;
  className?: string;
  /** Delay before the first piece, in ms. */
  delay?: number;
  /** Delay between pieces, in ms. */
  stagger?: number;
  /** Words (exact match) that get the animated brand gradient. */
  highlight?: string[];
}

/**
 * Splits text into masked pieces that rise into place when scrolled into
 * view (see RevealObserver). Screen readers get the plain sentence.
 */
export function SplitText({
  text,
  by = 'word',
  as: Tag = 'span',
  className,
  delay = 0,
  stagger = 60,
  highlight = [],
}: SplitTextProps) {
  const words = text.split(' ');
  let index = 0;
  const piece = (content: ReactNode, key: string, gradient: boolean) => {
    const style = { '--delay': `${delay + index++ * stagger}ms` } as CSSProperties;
    return (
      <span key={key} className="split-mask" aria-hidden>
        <span className={`split-piece${gradient ? ' text-gradient' : ''}`} style={style}>
          {content}
        </span>
      </span>
    );
  };
  return (
    <Tag className={className} data-split="">
      <span className="sr-only">{text}</span>
      {words.map((word, w) => {
        const gradient = highlight.includes(word.replace(/[.,!?]$/, ''));
        const space = w < words.length - 1 ? ' ' : '';
        if (by === 'word') {
          return (
            <span key={w}>
              {piece(word, `w${w}`, gradient)}
              {space}
            </span>
          );
        }
        return (
          <span key={w} className="inline-block whitespace-nowrap">
            {[...word].map((ch, c) => piece(ch, `c${w}-${c}`, gradient))}
            {space && <span aria-hidden>&nbsp;</span>}
          </span>
        );
      })}
    </Tag>
  );
}
