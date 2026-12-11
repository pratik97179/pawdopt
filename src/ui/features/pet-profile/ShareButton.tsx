"use client";

import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Opens the system share sheet, or copies the page address where there is none. */
export function ShareButton({ title }: Readonly<{ title: string }>) {

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        toast("Couldn't share the link.");
      }
    }
  }

  return (
    <Action emphasis="quiet" icon="share" onClick={share}>
      Share
    </Action>
  );
}
