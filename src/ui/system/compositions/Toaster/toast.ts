export type ToastAction = Readonly<{ label: string; onAction: () => void }>;
export type ToastItem = Readonly<{ id: number; message: string; action?: ToastAction }>;

const DURATION_MS = 5000;
const MAX_TOASTS = 3;

let items: readonly ToastItem[] = [];
let nextId = 1;
const timers = new Map<number, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

const publish = (next: readonly ToastItem[]) => {
  items = next;
  listeners.forEach((listener) => listener());
};

/**
 * Removes a toast now.
 * @param id the toast's id
 */
export function dismissToast(id: number) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  publish(items.filter((item) => item.id !== id));
}

/**
 * Shows a short message in the Toaster for five seconds. At most three show
 * at once; a new one pushes out the oldest.
 * @param message one sentence
 * @param options an optional action, such as Undo
 * @returns the toast's id
 */
export function toast(message: string, options: Readonly<{ action?: ToastAction }> = {}) {
  const id = nextId++;
  const next = [...items, { id, message, action: options.action }];
  next.slice(0, -MAX_TOASTS).forEach((old) => {
    clearTimeout(timers.get(old.id));
    timers.delete(old.id);
  });
  timers.set(id, setTimeout(() => dismissToast(id), DURATION_MS));
  publish(next.slice(-MAX_TOASTS));
  return id;
}

/** Subscribes to the toast list, for useSyncExternalStore. */
export const subscribeToasts = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The toasts showing now. */
export const currentToasts = () => items;

const none: readonly ToastItem[] = [];
/** No toasts on the server. */
export const serverToasts = () => none;
