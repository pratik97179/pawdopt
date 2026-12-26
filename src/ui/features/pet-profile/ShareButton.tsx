"use client";

import { toast } from "@/ui/system/compositions/Toaster/toast";
import { SharePlane } from "./StageIcons";
import styles from "./StageActions.module.css";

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
    <button type="button" className={styles.action} onClick={share}>
      <SharePlane />
      <span className="cutout">Share</span>
    </button>
  );
}
