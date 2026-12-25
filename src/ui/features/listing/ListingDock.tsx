import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./ListPetForm.module.css";

const NEXT = ["Health", "At home", "Story"];
const LONG_NAME = 16;

/**
 * The form's buttons and where the member is in it. The words for one step
 * and for two side by side are both here; CSS shows the pair that fits.
 */
export function ListingDock({
  step,
  name,
  saving,
  onBack,
}: Readonly<{
  step: number;
  name: string;
  saving: boolean;
  onBack: () => void;
}>) {
  const list = `List ${name && name.length <= LONG_NAME ? name : "my pet"}`;
  const spreadStep = step < 2 ? 1 : 2;
  return (
    <>
      <p className={styles.progress}>
        <span className={styles.single}>{step + 1} of 4</span>
        <span className={styles.spread}>{spreadStep} of 2</span>
      </p>
      <div className={styles.dock}>
        <span
          className={styles.back}
          data-first={step === 0 || undefined}
          data-first-spread={spreadStep === 1 || undefined}
        >
          <Action emphasis="secondary" size="large" onClick={onBack}>
            Back
          </Action>
        </span>
        <Action type="submit" size="large" fit="fill" pending={saving}>
          <span className={styles.single}>
            {step < NEXT.length ? `Next: ${NEXT[step]}` : list}
          </span>
          <span className={styles.spread}>
            {spreadStep === 1 ? "Next: At home" : list}
          </span>
        </Action>
      </div>
    </>
  );
}
