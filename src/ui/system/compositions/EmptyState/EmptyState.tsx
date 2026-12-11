import type { ReactNode } from "react";
import { Photo } from "../../primitives/Photo/Photo";
import { Stack } from "../../primitives/Stack/Stack";
import { Text } from "../../primitives/Text/Text";
import styles from "./EmptyState.module.css";

/**
 * One sentence, an optional small photo and one next step, centred.
 * @param message the sentence shown
 * @param photo optional small photo above it
 * @param children the single action, usually an Action
 */
export function EmptyState({
  message,
  photo,
  children,
}: Readonly<{
  message: string;
  photo?: Readonly<{ src: string; alt: string }>;
  children?: ReactNode;
}>) {
  return (
    <Stack gap="cluster" align="center" className={styles.empty}>
      {photo ? (
        <span className={styles.photo}>
          <Photo src={photo.src} alt={photo.alt} sizes="5rem" ratio="1/1" round="control" />
        </span>
      ) : null}
      <Text role="subheading" as="p" className={styles.message}>
        {message}
      </Text>
      {children}
    </Stack>
  );
}
