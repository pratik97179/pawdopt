import type { CSSProperties, ReactNode } from 'react';

type Mark = { box: string; place: CSSProperties; width: string; shape: ReactNode };

/**
 * Each stroke is its own small SVG pinned to an edge, at a fixed rem size,
 * so the doodles keep their scale on any section shape (a single stretched
 * SVG blows them up over the text on tall mobile sections).
 */
const MARKS: Mark[] = [
  { box: '0 0 84 24', width: '5rem', place: { top: '0.75rem', left: '1rem' }, shape: <path d="M2 22q20-20 40 0t40 0" strokeDasharray="2 8" /> },
  { box: '0 0 48 26', width: '2.5rem', place: { top: '0.75rem', left: '50%' }, shape: <path d="M8 18q8-12 16 0q8 12 16 0" /> },
  { box: '0 0 40 40', width: '2.25rem', place: { top: '1rem', right: '1.25rem' }, shape: <path d="M17 2l6 13 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z" /> },
  { box: '0 0 32 32', width: '2rem', place: { bottom: '1rem', right: '22%' }, shape: <circle cx="16" cy="16" r="14" /> },
  { box: '0 0 64 28', width: '4rem', place: { bottom: '0.75rem', left: '1.25rem' }, shape: <path d="M2 18c20-20 40 20 60 0" /> },
];

/** Hand-drawn background strokes. Place inside a `position: relative; overflow: hidden` section. */
export function Doodles() {
  return (
    <>
      {MARKS.map((m, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox={m.box}
          style={{
            position: 'absolute',
            ...m.place,
            width: m.width,
            height: 'auto',
            overflow: 'visible',
            pointerEvents: 'none',
            fill: 'none',
            stroke: 'var(--text-primary)',
            strokeWidth: 2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            opacity: 'var(--opacity-doodle)',
          }}
        >
          {m.shape}
        </svg>
      ))}
    </>
  );
}
