import type { IconName } from "./names";
import { iconPaths } from "./paths";

type IconProps = Readonly<{
  name: IconName;
  size?: number;
  title?: string;
  filled?: boolean;
}>;

/**
 * Line icon on a 24px grid drawn in currentColor.
 * @param name Icon to draw.
 * @param size Rendered width and height in px.
 * @param title Accessible name; without it the icon is hidden from assistive tech.
 * @param filled Fills the shape, used for the active heart.
 */
export function Icon({ name, size = 24, title, filled = false }: IconProps) {
  const labelled = title !== undefined;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : "true"}
      focusable="false"
    >
      {labelled && <title>{title}</title>}
      {iconPaths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
