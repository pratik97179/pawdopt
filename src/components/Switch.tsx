import styles from './Switch.module.css';

type Props = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** Labelled on/off switch (design system: Switch). The whole row is the hit area. */
export function Switch({ label, checked, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={styles.row}
      onClick={() => onChange(!checked)}
    >
      {label}
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </button>
  );
}
