import type { ButtonHTMLAttributes } from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import { tintOf, type Emphasis, type Intent } from "../Action/Action";
import styles from "../Action/Action.module.css";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../Icon/names";
import { Sticker } from "../Sticker/Sticker";
import type { StickerName } from "../Sticker/names";

type IconActionProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "style" | "children" | "aria-label"
> &
  Readonly<{
    label: string;
    tint?: Mat;
    emphasis?: Emphasis;
    intent?: Intent;
    size?: "small" | "regular" | "large";
  }> &
  (
    | Readonly<{ icon: IconName; sticker?: undefined }>
    | Readonly<{ sticker: StickerName; icon?: undefined }>
  );

/**
 * A round, icon-only button. `label` is required and becomes its accessible
 * name. Shares Action's stylesheet, so both press and hover the same way.
 * @param icon glyph to draw
 * @param sticker doodle to show instead of a glyph
 * @param tint colours the button
 * @param label accessible name, such as "Close"
 * @param emphasis visual weight; quiet (no fill) by default
 * @param intent critical marks destructive actions
 * @param size regular is the 44px hit area, large the control height, or larger still for a doodle
 */
export function IconAction({
  icon,
  sticker,
  label,
  tint,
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
      data-tint={tint}
      style={tintOf(tint)}
    >
      {sticker ? (
        <Sticker name={sticker} size={36} />
      ) : (
        <Icon name={icon} size={size === "large" ? 24 : 20} />
      )}
    </button>
  );
}
