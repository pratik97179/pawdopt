import type { ReactNode } from "react";
import { Photo } from "../../primitives/Photo/Photo";
import { Sticker } from "../../primitives/Sticker/Sticker";
import type { StickerName } from "../../primitives/Sticker/names";
import { Text } from "../../primitives/Text/Text";
import styles from "./EmptyState.module.css";

export type EmptyPhoto = Readonly<{ src: string; alt: string }>;

/**
 * A pet's print on a small stack, one sentence and one next step, centred.
 * @param message the sentence shown
 * @param detail optional second line on what comes next
 * @param photo the front print's photo
 * @param sticker doodle on the front print instead; no stack without either
 * @param as heading level when the sentence titles its page or section
 * @param children the single action, usually an Action
 */
export function EmptyState({
  message,
  detail,
  photo,
  sticker,
  as: Message = "p",
  children,
}: Readonly<{
  message: string;
  detail?: string;
  photo?: EmptyPhoto;
  sticker?: StickerName;
  as?: "p" | "h1" | "h2";
  children?: ReactNode;
}>) {
  return (
    <div className={styles.empty}>
      {photo || sticker ? (
        <div className={styles.stack}>
          <span className={styles.print} aria-hidden="true" />
          <span className={styles.print} aria-hidden="true" />
          <span className={styles.print}>
            {photo ? (
              <Photo src={photo.src} alt={photo.alt} sizes="12rem" ratio="1/1" />
            ) : (
              sticker && <Sticker name={sticker} />
            )}
          </span>
        </div>
      ) : null}
      <div className={styles.words}>
        <Message className={styles.message}>{message}</Message>
        {detail ? (
          <Text as="p" tone="ink-soft">
            {detail}
          </Text>
        ) : null}
      </div>
      {children}
    </div>
  );
}
