import type { ReactNode } from "react";
import styles from "./RoundAction.module.css";

type RoundActionProps = Readonly<{
  "aria-label": string;
  children: ReactNode;
  tone?: "neutral" | "accent";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  state?: "hover" | "pressed" | "focus";
}>;

/**
 * 60px circular deck action.
 * @param aria-label Required accessible name.
 * @param tone accent fills with the brand colour for the primary deck action.
 */
export function RoundAction({
  children,
  tone = "neutral",
  state,
  ...rest
}: RoundActionProps) {
  return (
    <button
      type="button"
      className={styles.action}
      data-tone={tone}
      data-state={state}
      {...rest}
    >
      {children}
    </button>
  );
}
