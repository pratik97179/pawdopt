import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../Icon/names";
import styles from "./Badge.module.css";

type BadgeProps = Readonly<{
  tone?: "neutral" | "accent" | "positive";
  icon?: IconName;
  children: ReactNode;
}>;

/**
 * Short status or trait label, such as "Verified" or "Good with kids".
 * @param tone neutral for traits, accent to draw the eye, positive for good news
 * @param icon leading icon
 */
export function Badge({ tone = "neutral", icon, children }: BadgeProps) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}
