import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { Icon } from "../Icon/Icon";
import type { IconName } from "../Icon/names";
import { Spinner } from "../Spinner/Spinner";
import styles from "./Action.module.css";

export type Emphasis = "primary" | "secondary" | "raised" | "quiet";
export type Intent = "neutral" | "critical";

type Look = Readonly<{
  emphasis?: Emphasis;
  intent?: Intent;
  size?: "small" | "regular" | "large";
  fit?: "content" | "fill";
  icon?: IconName;
  pending?: boolean;
  disabled?: boolean;
  children: ReactNode;
}>;

type Excluded = keyof Look | "className" | "style";

type ButtonAction = Look &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, Excluded> &
  Readonly<{ href?: undefined; type?: "button" | "submit" | "reset" }>;

type LinkAction = Look &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, Excluded> &
  Readonly<{ href: string }>;

export type ActionProps = ButtonAction | LinkAction;

/**
 * The one text action, a paper sticker with a white cut edge. Renders a `next/link` when given `href`, otherwise a
 * `<button type="button">`. Press feedback and hover come with it.
 * @param emphasis visual weight: primary is yellow, secondary cream, quiet plain paper; raised is plain and floats over content
 * @param intent critical marks destructive actions
 * @param size regular is the control height, large the hero height, small sits in a toolbar or beside text
 * @param fit fill stretches to the parent's width
 * @param icon leading icon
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
    "aria-busy": pending || undefined,
  };
  const content = (
    <>
      <span className={styles.label}>
        {icon && <Icon name={icon} size={16} />}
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
