"use client";

import { useState } from "react";
import { Meter } from "../primitives/Meter";
import { Skeleton } from "../primitives/Skeleton";
import { Spinner } from "../primitives/Spinner";
import { Button } from "../primitives/Button";
import { ConfirmDialog } from "../patterns/ConfirmDialog";
import { EmptyState } from "../patterns/EmptyState";
import { Sheet } from "../patterns/Sheet";
import { useToast } from "../patterns/toast/ToastProvider";
import styles from "./gallery.module.css";
import { Section } from "./Section";

/** Meter, Spinner, Skeleton, Toast, ConfirmDialog, Sheet and EmptyState with live demos. */
export function FeedbackSection() {
  const toast = useToast();
  const [confirm, setConfirm] = useState<"simple" | "typed" | null>(null);
  const [sheet, setSheet] = useState(false);

  return (
    <Section title="Feedback">
      <div className={styles.matrix}>
        <span className={styles.value}>Meter</span>
        <div className={styles.formGrid}>
          <Meter label="Energy, 1 of 5" value={1} />
          <Meter label="Energy, 3 of 5" value={3} />
          <Meter label="Energy, 5 of 5" value={5} />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Spinner and Skeleton</span>
        <div className={styles.row}>
          <Spinner label="Loading pets" />
          <Skeleton width="8rem" height="1rem" />
          <Skeleton width="3rem" height="3rem" round />
          <Skeleton width="12rem" height="6rem" />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Toast</span>
        <div className={styles.row}>
          <Button
            variant="secondary"
            onClick={() => toast.show("Saved to your shortlist")}
          >
            Show toast
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.show("Removed from your shortlist", {
                action: { label: "Undo", onAction: () => {} },
              })
            }
          >
            Show toast with undo
          </Button>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>ConfirmDialog and Sheet</span>
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => setConfirm("simple")}>
            Open confirm dialog
          </Button>
          <Button variant="secondary" onClick={() => setConfirm("typed")}>
            Open type-to-confirm dialog
          </Button>
          <Button variant="secondary" onClick={() => setSheet(true)}>
            Open sheet
          </Button>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>EmptyState</span>
        <EmptyState
          message="No pets match yet. Try a bigger area."
          photo={{
            src: "/seed/1477884213360-7e9d7dcc1e48-320.webp",
            alt: "A resting dog",
          }}
          action={{ label: "Loosen filters", onClick: () => {} }}
        />
      </div>
      <ConfirmDialog
        open={confirm === "simple"}
        title="Withdraw this application?"
        description="The shelter will be told. You can apply again later."
        confirmLabel="Withdraw application"
        destructive
        onConfirm={() => setConfirm(null)}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === "typed"}
        title="Delete your account?"
        description="This removes your profile and cannot be undone."
        confirmLabel="Delete account"
        destructive
        typeToConfirm="delete"
        onConfirm={() => setConfirm(null)}
        onCancel={() => setConfirm(null)}
      />
      <Sheet open={sheet} title="Filters" onClose={() => setSheet(false)}>
        <p>Choose species, size and distance.</p>
      </Sheet>
    </Section>
  );
}
