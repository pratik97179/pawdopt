// 24×24 line icons, 2px stroke, round caps. Sized with size-icon-* tokens.

const PATHS = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16.5 16.5L21 21',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  news: 'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z M7 9h10 M7 13h10 M7 17h6',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 3 8 3 8H3s3-2 3-8 M10 21a2 2 0 0 0 4 0',
  bone: 'M7 7a2.5 2.5 0 1 0-3 3l3 3 3-3 4 4-3 3a2.5 2.5 0 1 0 3 3 2.5 2.5 0 1 0 3-3l-3-3-4-4 3-3a2.5 2.5 0 1 0-3-3 2.5 2.5 0 1 0-3 3z',
  sliders: 'M4 7h10 M18 7h2 M4 17h4 M12 17h8 M16 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4z M10 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  heart: 'M12 20s-7-4.4-9-8.5C1.6 8.4 3.6 5 7 5c2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3.4 0 5.4 3.4 4 6.5C19 15.6 12 20 12 20z',
  shelter: 'M3 11l9-7 9 7v9H3z M9 20v-5h6v5',
  vet: 'M12 5v14 M5 12h14',
  park: 'M12 3l6 9h-4l4 6H6l4-6H6z M12 18v3',
  store: 'M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0',
  locate: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3',
} as const;

export type IconName = keyof typeof PATHS;

type Props = {
  name: IconName;
  size?: string;
  filled?: boolean;
  className?: string;
};

export function Icon({ name, size = 'var(--size-icon-md)', filled = false, className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      style={{ width: size, height: size, flex: 'none' }}
      fill={filled ? 'var(--accent-bean)' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
