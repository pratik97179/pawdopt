import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { TextRole, Tone } from "../../foundations/tokens/tokens";
import styles from "./Text.module.css";

type TextElement =
  | "p"
  | "span"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "strong"
  | "em"
  | "small"
  | "label"
  | "li"
  | "figcaption"
  | "div";

export type TextTone = Extract<
  Tone,
  | "ink"
  | "ink-soft"
  | "ink-quiet"
  | "ink-faint"
  | "ink-inverse"
  | "accent-ink"
  | "positive"
  | "critical"
>;

const elementFor: Readonly<Record<TextRole, TextElement>> = {
  hero: "h1",
  title: "h1",
  heading: "h2",
  subheading: "h3",
  sentence: "p",
  body: "p",
  note: "p",
  caption: "span",
  figure: "span",
};

type TextProps = Omit<HTMLAttributes<HTMLElement>, "style" | "color" | "role"> &
  Readonly<{
    role?: TextRole;
    as?: TextElement;
    tone?: TextTone;
    htmlFor?: string;
    children: ReactNode;
  }>;

/**
 * Text in one type role. The element follows the role (title is an h1,
 * caption a span) unless `as` says otherwise, so heading levels stay a
 * document decision, not a styling one.
 * @param role type role bundling face, size, line height, weight and tracking
 * @param as element to render, from a closed set
 * @param tone text colour; inherits when omitted
 * @param htmlFor target control when rendered as a label
 * @param className for placement by the parent only
 */
export function Text({
  role = "body",
  as,
  tone,
  className,
  children,
  ...rest
}: TextProps) {
  const Element = as ?? elementFor[role];
  return (
    <Element
      {...rest}
      className={className ? `${styles.text} ${className}` : styles.text}
      data-role={role}
      style={
        tone
          ? ({ "--text-tone": `var(--color-${tone})` } as CSSProperties)
          : undefined
      }
    >
      {children}
    </Element>
  );
}
