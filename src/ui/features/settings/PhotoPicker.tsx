"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Avatar } from "@/ui/system/primitives/Avatar/Avatar";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Spinner } from "@/ui/system/primitives/Spinner/Spinner";
import { Action } from "@/ui/system/primitives/Action/Action";
import type { PhotoResult } from "./settingsState";
import { squarePhoto } from "./squarePhoto";
import styles from "./PhotoPicker.module.css";

const UNREADABLE = "We couldn't read that photo. Try a JPG or PNG.";
const FAILED = "Your photo didn't save. Try again.";

/**
 * The user's avatar as a button that swaps in a photo from their device. It
 * saves at once, since the photo is its own preview. A second button removes it.
 * @param name drawn on the collar tag while there is no photo
 * @param src the saved photo, if any
 * @param save stores the photo in the form's `photo` field, or removes it when empty
 */
export function PhotoPicker({
  name,
  src,
  save,
}: Readonly<{
  name: string;
  src?: string;
  save: (formData: FormData) => Promise<PhotoResult>;
}>) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [shown, setShown] = useState(src);

  const send = (photo: Blob | null) =>
    start(async () => {
      const formData = new FormData();
      if (photo) formData.set("photo", photo, "photo.jpg");
      const result = await save(formData).catch(() => null);
      if (result?.ok) setShown(result.src);
      else toast(result?.message ?? FAILED);
    });

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    const file = field.files?.[0];
    if (!file) return;
    const photo = await squarePhoto(file);
    // Cleared so that picking the same file again still counts as a change.
    field.value = "";
    if (photo) send(photo);
    else toast(UNREADABLE);
  };

  return (
    <div className={styles.picker}>
      <button
        type="button"
        className={styles.photo}
        aria-label={shown ? "Change your photo" : "Add your photo"}
        aria-busy={pending || undefined}
        onClick={() => !pending && input.current?.click()}
      >
        <Avatar key={shown} name={name} src={shown} size="large" aria-hidden />
        <span className={styles.badge} aria-hidden="true">
          <Icon name="camera" size={16} />
          <Spinner size="small" />
        </span>
      </button>
      {shown && (
        <Action
          emphasis="quiet"
          size="small"
          disabled={pending}
          onClick={() => send(null)}
        >
          Remove
        </Action>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label="Photo file"
        onChange={pick}
      />
    </div>
  );
}
