import type { ButtonHTMLAttributes } from "react";
import type { Emphasis, Intent } from "../Action/Action";
import styles from "../Action/Action.module.css";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../Icon/names";

type IconActionProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "style" | "children" | "aria-label"
> &
  Readonly<{
    icon: IconName;
    label: string;
    emphasis?: Emphasis;
    intent?: Intent;
    size?: "small" | "regular" | "large";
  }>;

/**
 * A round, icon-only button. `label` is required and becomes its accessible
 * name. Shares Action's stylesheet, so both press and hover the same way.
 * @param icon glyph to draw
 * @param label accessible name, such as "Close"
 * @param emphasis visual weight; quiet (no fill) by default
 * @param intent critical marks destructive actions
 * @param size regular is the 44px hit area, large the control height
 */
export function IconAction({
  icon,
  label,
  emphasis = "quiet",
  intent = "neutral",
  size = "regular",
  type = "button",
  ...button
}: IconActionProps) {
  return (
    <button
      {...button}
      type={type}
      aria-label={label}
      className={styles.action}
      data-shape="icon"
      data-emphasis={emphasis}
      data-intent={intent === "neutral" ? undefined : intent}
      data-size={size}
    >
      <Icon name={icon} size={size === "large" ? 24 : 20} />
    </button>
  );
}
