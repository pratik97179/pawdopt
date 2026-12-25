import type { CSSProperties, ReactNode } from "react";
import type { Mat } from "../../foundations/tokens/tokens";
import { Pin, type PinTone } from "../Pin/Pin";
import styles from "./Print.module.css";

type PrintProps = Readonly<{
  as?: "div" | "span";
  media: ReactNode;
  mat?: Mat | "plain";
  turn?: number;
  pin?: PinTone;
  pinShift?: number;
  flag?: ReactNode;
  picked?: boolean;
  children?: ReactNode;
}>;

/**
 * A white photo card lifted off the board, with room for a caption. It fills
 * the height its parent gives it, and the picture takes what the caption leaves.
 * @param as "span" inside a button or label, where a div is not allowed
 * @param media a photo that fills the frame, or a sticker
 * @param mat backing for a sticker: a colour, or plain for the bare card; leave out for a photo
 * @param turn tilt in degrees
 * @param pin colour of the pin holding it up; unpinned when omitted
 * @param pinShift px the pin sits off the middle
 * @param flag short paper label over the picture's lower corner
 * @param picked for a card that is a choice: true pins it up straight on warm
 *   paper, false leaves it unpinned with its pin ready to drop in
 * @param children caption under the picture
 */
export function Print({
  as: Element = "div",
  media,
  mat,
  turn = 0,
  pin,
  pinShift,
  flag,
  picked,
  children,
}: PrintProps) {
  const style = {
    "--print-turn": `${turn}deg`,
    "--print-mat": mat && mat !== "plain" ? `var(--mat-${mat})` : undefined,
  } as CSSProperties;

  // The pin comes last so the photo stays the first image in the card.
  return (
    <Element className={styles.print} data-picked={picked || undefined} style={style}>
      <span className={styles.frame}>
        <span className={styles.media} data-mat={mat}>
          {media}
        </span>
        {flag ? <span className={styles.flag}>{flag}</span> : null}
      </span>
      {children ? <Element className={styles.caption}>{children}</Element> : null}
      {pin || picked !== undefined ? (
        <Pin tone={pin} shift={pinShift} out={picked === false} />
      ) : null}
    </Element>
  );
}
