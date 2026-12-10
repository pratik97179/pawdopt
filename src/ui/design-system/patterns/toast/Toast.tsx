import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import type { ToastAction } from "./ToastProvider";
import styles from "./Toast.module.css";

/** One toast: message, optional action button and a close button. */
export function Toast({
  message,
  action,
  onDismiss,
}: Readonly<{
  message: string;
  action?: ToastAction;
  onDismiss: () => void;
}>) {
  return (
    <div className={styles.toast}>
      <p className={styles.message}>{message}</p>
      {action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            action.onAction();
            onDismiss();
          }}
        >
          {action.label}
        </button>
      )}
      <IconAction icon="x" label="Dismiss" onClick={onDismiss} />
    </div>
  );
}
