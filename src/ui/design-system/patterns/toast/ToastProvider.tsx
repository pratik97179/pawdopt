"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "./Toast";
import styles from "./Toast.module.css";

export const TOAST_DURATION_MS = 5000;
export const MAX_TOASTS = 3;

export type ToastAction = Readonly<{ label: string; onAction: () => void }>;
type ToastItem = Readonly<{
  id: number;
  message: string;
  action?: ToastAction;
}>;
type ToastApi = Readonly<{
  show: (message: string, options?: { action?: ToastAction }) => void;
  dismiss: (id: number) => void;
}>;

const ToastContext = createContext<ToastApi | null>(null);

/** Access to show and dismiss toasts; must be inside ToastProvider. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside ToastProvider");
  return api;
}

/** Holds up to three toasts, auto-dismisses each after 5 s in a polite live region. */
export function ToastProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const show = useCallback<ToastApi["show"]>(
    (message, options) => {
      const id = nextId.current++;
      setToasts((current) => {
        const next = [...current, { id, message, action: options?.action }];
        for (const old of next.slice(0, -MAX_TOASTS)) {
          clearTimeout(timers.current.get(old.id));
          timers.current.delete(old.id);
        }
        return next.slice(-MAX_TOASTS);
      });
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION_MS),
      );
    },
    [dismiss],
  );

  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div role="status" aria-live="polite" className={styles.region}>
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.message}
            action={t.action}
            onDismiss={() => dismiss(t.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
