import type { PetLook, Species } from '@/data/pets';

const v = (token: string) => `var(--${token})`;

type Props = {
  species: Species;
  look: Pick<PetLook, 'coat' | 'ear'>;
  size?: string;
  className?: string;
};

/** Doodled pet face drawn from illustration tokens. */
export function PetPortrait({ species, look, size = '8.75rem', className }: Props) {
  const dims = { width: size, height: size };
  if (species === 'cat') {
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true" className={className} style={dims}>
        <path d="M30 46L34 16L56 34Z" fill={v(look.coat)} />
        <path d="M90 46L86 16L64 34Z" fill={v(look.coat)} />
        <path d="M35 40L37 24L49 34Z" fill={v('accent-bean')} />
        <path d="M85 40L83 24L71 34Z" fill={v('accent-bean')} />
        <ellipse cx="60" cy="64" rx="34" ry="31" fill={v(look.coat)} />
        <ellipse cx="47" cy="60" rx="6" ry="7" fill={v(look.ear)} />
        <ellipse cx="73" cy="60" rx="6" ry="7" fill={v(look.ear)} />
        <ellipse cx="47" cy="60" rx="2" ry="5" fill={v('text-primary')} />
        <ellipse cx="73" cy="60" rx="2" ry="5" fill={v('text-primary')} />
        <path d="M56 73L64 73L60 78Z" fill={v('accent-bean')} />
        <path
          d="M28 74H44M28 80L44 77M92 74H76M92 80L76 77"
          stroke={v('illo-whisker')}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className} style={dims}>
      <path d="M22 40C10 46 8 74 20 84C28 78 32 60 34 46Z" fill={v(look.ear)} />
      <path d="M98 40C110 46 112 74 100 84C92 78 88 60 86 46Z" fill={v(look.ear)} />
      <ellipse cx="60" cy="62" rx="36" ry="34" fill={v(look.coat)} />
      <ellipse cx="60" cy="78" rx="18" ry="13" fill={v('illo-muzzle')} />
      <circle cx="46" cy="58" r="4.5" fill={v('text-primary')} />
      <circle cx="74" cy="58" r="4.5" fill={v('text-primary')} />
      <circle cx="47.5" cy="56.5" r="1.4" fill={v('illo-white')} />
      <circle cx="75.5" cy="56.5" r="1.4" fill={v('illo-white')} />
      <path d="M54 72Q60 68 66 72Q63 78 60 78Q57 78 54 72Z" fill={v('text-primary')} />
      <path
        d="M60 78Q60 84 54 85M60 78Q60 84 66 85"
        stroke={v('text-primary')}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="38" cy="70" rx="5" ry="3" fill={v('accent-bean')} opacity={0.6} />
      <ellipse cx="82" cy="70" rx="5" ry="3" fill={v('accent-bean')} opacity={0.6} />
    </svg>
  );
}
