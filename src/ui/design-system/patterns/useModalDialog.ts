import { useEffect, useRef } from "react";

/**
 * Opens a native dialog modally while `open` is true and restores focus to
 * the previously focused element when it closes.
 * @param open Whether the dialog should be shown.
 * @param onClose Called when Esc is pressed; the parent decides to close.
 * @param lockScroll Locks body scroll while open.
 * @returns Ref to attach to the dialog element.
 */
export function useModalDialog(
  open: boolean,
  onClose: () => void,
  lockScroll = false,
) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const cancel = (event: Event) => {
      event.preventDefault();
      onCloseRef.current();
    };
    dialog.addEventListener("cancel", cancel);
    if (!dialog.open) dialog.showModal();
    if (lockScroll) document.body.style.overflow = "hidden";
    return () => {
      dialog.removeEventListener("cancel", cancel);
      if (dialog.open) dialog.close();
      if (lockScroll) document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open, lockScroll]);

  return ref;
}
