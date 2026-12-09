import type { ReactNode } from "react";
import styles from "./IconButton.module.css";

type IconButtonProps = Readonly<{
  "aria-label": string;
  children: ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  pressed?: boolean;
  state?: "hover" | "pressed" | "focus";
}>;

/**
 * Icon-only button with a 44px target.
 * @param aria-label Required accessible name.
 * @param pressed Sets aria-pressed for toggles such as the heart.
 */
export function IconButton({
  children,
  pressed,
  state,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-pressed={pressed}
      data-state={state}
      {...rest}
    >
      {children}
    </button>
  );
}
