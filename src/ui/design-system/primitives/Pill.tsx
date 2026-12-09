import { Icon } from "../icons/Icon";
import type { IconName } from "../icons/names";
import styles from "./Pill.module.css";

type PillProps = Readonly<{
  variant?: "neutral" | "positive" | "warm" | "glass";
  icon?: IconName;
  children: React.ReactNode;
}>;

/**
 * Small status or trait label.
 * @param variant Colour treatment; glass is for use over photos.
 * @param icon Optional leading icon.
 */
export function Pill({ variant = "neutral", icon, children }: PillProps) {
  return (
    <span className={styles.pill} data-variant={variant}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}
