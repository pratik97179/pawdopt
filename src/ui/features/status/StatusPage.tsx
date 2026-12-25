import type { ReactNode } from "react";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { EmptyState } from "@/ui/system/compositions/EmptyState/EmptyState";
import { statusPhotos, type StatusPhoto } from "./statusPhotos";
import styles from "./StatusPage.module.css";

/**
 * Full-page notice for 404s, errors and pages with nothing on them yet: a
 * print, one sentence and one next step, in the middle of the page.
 * @param message the sentence shown, as the page's heading
 * @param detail optional second line on what comes next
 * @param photo which pet fronts it
 * @param children the single action
 */
export function StatusPage({
  message,
  detail,
  photo = "lost",
  children,
}: Readonly<{
  message: string;
  detail?: string;
  photo?: StatusPhoto;
  children: ReactNode;
}>) {
  return (
    <PageTransition>
      <div className={styles.page}>
        <EmptyState
          as="h1"
          message={message}
          detail={detail}
          photo={statusPhotos[photo]}
        >
          {children}
        </EmptyState>
      </div>
    </PageTransition>
  );
}
