"use client";

import { useRef, useState } from "react";
import type { AreaPoint } from "@/application/ports/AreaRepository";
import { Action } from "@/ui/system/primitives/Action/Action";
import { AreaPicker } from "./AreaPicker";
import ask from "./ask.module.css";
import type { StepProps } from "./stepProps";
import styles from "./AreaStep.module.css";

/**
 * Where the pet lives. A wide screen has the map in place; a narrow one names
 * the area and opens the map full screen.
 * @param inline whether the map sits in the page
 * @param shown whether this step is on screen; the map only loads then
 */
export function AreaStep({
  draft,
  errors,
  onEdit,
  inline,
  shown,
}: StepProps & Readonly<{ inline: boolean; shown: boolean }>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<AreaPoint | null>(null);
  const { area } = draft;
  const name = draft.name.trim() || "Your pet";

  const open = () => {
    setPicked(area);
    setChoosing(true);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const use = () => {
    onEdit({ area: picked });
    close();
  };

  return (
    <div
      className={styles.area}
      data-field="area"
      data-invalid={errors.area ? true : undefined}
    >
      <h2 className={ask.question}>
        {name} {draft.sex === "mixed" ? "live" : "lives"} in
      </h2>
      {!inline && (
        <>
          {area && <p className={styles.name}>{area.name}</p>}
          <button type="button" className={ask.link} onClick={open}>
            {area ? "Change area" : "Choose your area"}
          </button>
        </>
      )}
      <p className={styles.hint}>People see the area, never your address.</p>
      {errors.area && <p className={ask.error}>{errors.area}</p>}
      {inline && shown && (
        <AreaPicker area={area} onAreaChange={(next) => onEdit({ area: next })} />
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Choose your area"
        onClose={() => setChoosing(false)}
      >
        {choosing && !inline && (
          <>
            <div className={styles.head}>
              <span className={ask.question}>Type your area, or move the map</span>
              <button type="button" className={ask.link} onClick={close}>
                Cancel
              </button>
            </div>
            <AreaPicker area={picked} onAreaChange={setPicked} />
            <Action size="large" fit="fill" disabled={!picked} onClick={use}>
              {picked ? `Use ${picked.name}` : "Use this area"}
            </Action>
          </>
        )}
      </dialog>
    </div>
  );
}
