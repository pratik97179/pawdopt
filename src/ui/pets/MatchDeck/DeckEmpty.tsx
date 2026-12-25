import { useEffect, useRef } from "react";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Print } from "@/ui/system/primitives/Print/Print";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import type { StickerName } from "@/ui/system/primitives/Sticker/names";
import own from "./DeckEmpty.module.css";
import styles from "./MatchDeck.module.css";

type Action = Readonly<
  { label: string } & (
    | { href: string; onClick?: undefined }
    | { href?: undefined; onClick: () => void }
  )
>;

/**
 * The card left on the pin when no pet is: a sticker, what happened, one line
 * and one action. Takes the focus if the button that emptied the deck had it.
 * @param sticker doodle on the card
 * @param title what happened, in a few words
 * @param message the next step in one sentence
 * @param action the single way forward
 */
export function DeckEmpty({
  sticker,
  title,
  message,
  action,
}: Readonly<{
  sticker: StickerName;
  title: string;
  message: string;
  action: Action;
}>) {
  const next = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement !== document.body) return;
    next.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, []);

  return (
    <div className={styles.card} data-pos="0">
      <Print turn={-1} mat="sage" media={<Sticker name={sticker} sizes="27rem" />}>
        <div ref={next} className={own.caption}>
          <h2>{title}</h2>
          <p>{message}</p>
          {action.href !== undefined ? (
            <Action href={action.href}>{action.label}</Action>
          ) : (
            <Action onClick={action.onClick}>{action.label}</Action>
          )}
        </div>
      </Print>
    </div>
  );
}
