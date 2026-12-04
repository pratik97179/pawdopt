import { KIND_LABEL, type Place } from '@/data/places';
import { Icon } from '../Icon';
import styles from './PlacePin.module.css';

type Props = {
  place: Place;
  selected: boolean;
  onSelect: (id: string) => void;
  /** Extra transform so the pin stands upright on a tilted plane. */
  className?: string;
  style?: React.CSSProperties;
};

/** Teardrop map pin (design system: MapPin), tinted by place kind. */
export function PlacePin({ place, selected, onSelect, className, style }: Props) {
  return (
    <button
      type="button"
      className={[styles.pin, className].filter(Boolean).join(' ')}
      style={style}
      aria-label={`${place.name}, ${KIND_LABEL[place.kind]}`}
      aria-pressed={selected}
      onClick={() => onSelect(place.id)}
    >
      <span className={styles.drop} style={{ background: `var(--pin-${place.kind})` }}>
        <Icon name={place.kind} size="var(--size-icon-md)" className={styles.icon} />
      </span>
      <span className={styles.shadow} aria-hidden="true" />
    </button>
  );
}

/** "You are here" dot with a soft pulse. */
export function YouAreHere({ style, className }: { style?: React.CSSProperties; className?: string }) {
  return (
    <span className={[styles.you, className].filter(Boolean).join(' ')} style={style} role="img" aria-label="You are here">
      <span className={styles.pulse} />
      <span className={styles.dot} />
    </span>
  );
}
