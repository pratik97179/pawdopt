"use client";

import { useToast } from "@/ui/design-system/patterns/toast/ToastProvider";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Opens the system share sheet, or copies the page address where there is none. */
export function ShareButton({ title }: Readonly<{ title: string }>) {
  const toast = useToast();

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.show("Link copied");
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        toast.show("Couldn't share the link.");
      }
    }
  }

  return (
    <Action emphasis="quiet" icon="share" onClick={share}>
      Share
    </Action>
  );
}
