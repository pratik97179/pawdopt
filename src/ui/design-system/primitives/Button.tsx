import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

type Common = Readonly<{
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  block?: boolean;
  state?: "hover" | "pressed" | "focus";
  className?: string;
  children: ReactNode;
}>;

type ButtonProps = Common &
  Readonly<{
    href?: undefined;
    type?: "button" | "submit";
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
  }>;

type LinkProps = Common &
  Readonly<{
    href: string;
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  }>;

/**
 * Action button; renders an anchor when `href` is given, a button otherwise.
 * @param variant Visual weight of the action.
 * @param size md is 48px, lg is 56px.
 * @param loading Shows a spinner, keeps the width and sets aria-busy.
 * @param state Forces a visual state for the gallery.
 */
export function Button(props: ButtonProps | LinkProps) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    block = false,
    state,
    className,
    children,
  } = props;
  const inactive = disabled || loading;
  const shared = {
    className: className ? `${styles.button} ${className}` : styles.button,
    "data-variant": variant,
    "data-size": size,
    "data-block": block || undefined,
    "data-state": state,
    "data-loading": loading || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": inactive || undefined,
  };
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
    </>
  );

  if (props.href !== undefined) {
    const { href, onClick } = props;
    if (inactive) {
      return (
        <a {...shared} role="link" onClick={(e) => e.preventDefault()}>
          {content}
        </a>
      );
    }
    return (
      <Link {...shared} href={href} onClick={onClick}>
        {content}
      </Link>
    );
  }
  const { type = "button", onClick } = props;
  return (
    <button
      {...shared}
      type={type}
      disabled={disabled}
      onClick={loading ? undefined : onClick}
    >
      {content}
    </button>
  );
}
