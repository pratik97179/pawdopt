import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
  Ref,
} from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../Icon/names";
import { Spinner } from "../Spinner/Spinner";
import { Sticker } from "../Sticker/Sticker";
import type { StickerName } from "../Sticker/names";
import styles from "./Action.module.css";

export type Emphasis = "hero" | "primary" | "secondary" | "raised" | "quiet";
export type Intent = "neutral" | "critical";

type Look = Readonly<{
  emphasis?: Emphasis;
  intent?: Intent;
  size?: "small" | "regular" | "large";
  fit?: "content" | "fill";
  icon?: IconName;
  sticker?: StickerName;
  tint?: Mat;
  pending?: boolean;
  disabled?: boolean;
  children: ReactNode;
}>;

/** Inline colour for an action that sits on a mat's shade; undefined without one. */
export const tintOf = (tint: Mat | undefined) =>
  tint &&
  ({
    "--action-tint": `var(--mat-${tint})`,
    "--action-lettering": `var(--lettering-${tint})`,
  } as CSSProperties);

type Excluded = keyof Look | "className" | "style";

type ButtonAction = Look &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, Excluded> &
  Readonly<{ href?: undefined; type?: "button" | "submit" | "reset"; ref?: Ref<HTMLButtonElement> }>;

type LinkAction = Look &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, Excluded> &
  Readonly<{ href: string }>;

export type ActionProps = ButtonAction | LinkAction;

/**
 * The one text action, a paper sticker with a white cut edge. Renders a `next/link` when given `href`, otherwise a
 * `<button type="button">`. Press feedback and hover come with it.
 * @param emphasis visual weight: hero is orange, for the one step a page leads to, primary is yellow, secondary cream, quiet plain paper; raised is plain and floats over content
 * @param intent critical marks destructive actions
 * @param size regular is the control height, large the hero height, small sits in a toolbar or beside text
 * @param fit fill stretches to the parent's width
 * @param icon leading icon
 * @param sticker leading doodle, taller than the button so it hangs over the edge
 * @param tint colours the sticker, for one that is a choice or a place rather than a step
 * @param pending closes the button into a round loader and opens it again when false; keeps its
 *   space and focus, sets aria-busy and ignores presses. Leave unset on actions that never load
 * @param disabled a disabled or pending link keeps its text but drops its href
 */
export function Action(props: ActionProps) {
  const {
    emphasis = "primary",
    intent = "neutral",
    size = "regular",
    fit = "content",
    icon,
    sticker,
    tint,
    pending,
    disabled = false,
    children,
    ...native
  } = props;
  const look = {
    className: styles.action,
    "data-emphasis": emphasis,
    "data-intent": intent === "neutral" ? undefined : intent,
    "data-size": size,
    "data-fit": fit,
    "data-tint": tint,
    style: tintOf(tint),
    "aria-busy": pending || undefined,
  };
  const content = (
    <>
      <span className={styles.label}>
        {icon && <Icon name={icon} size={16} />}
        {sticker && (
          <span className={styles.doodle}>
            <Sticker name={sticker} size={44} />
          </span>
        )}
        {children}
      </span>
      {pending !== undefined && (
        <span className={styles.busy} aria-hidden="true">
          <Spinner size="small" />
        </span>
      )}
    </>
  );

  if (native.href !== undefined) {
    const { href, onClick, ...anchor } = native as Omit<LinkAction, keyof Look>;
    if (disabled || pending) {
      return (
        <a {...anchor} {...look} role="link" aria-disabled={disabled || undefined}>
          {content}
        </a>
      );
    }
    return (
      <Link
        {...anchor}
        {...look}
        href={href}
        onClick={onClick}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", onClick, ...button } = native as Omit<ButtonAction, keyof Look>;
  return (
    <button
      {...button}
      {...look}
      type={pending ? "button" : type}
      disabled={disabled}
      onClick={pending ? undefined : onClick}
    >
      {content}
    </button>
  );
}
