import { MAX_ALONE_HOURS } from "@/domain/pet/listingLimits";
import ask from "./ask.module.css";
import { usualFor } from "./breeds";
import { Counter } from "./Counter";
import { PawScale } from "./PawScale";
import type { StepProps } from "./stepProps";
import { WordChoice } from "./WordChoice";
import styles from "./ListPetForm.module.css";

const ANSWERS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unknown", label: "Not sure" },
] as const;

const COMPANY = [
  { field: "goodWithKids", question: "Good with kids?" },
  { field: "goodWithCats", question: "Good with cats?" },
  { field: "goodWithDogs", question: "Good with dogs?" },
] as const;

const ENERGY = ["Sleepy", "Calm", "Playful", "Lively", "Non-stop"].map(
  (label, index) => ({ value: index + 1, label }),
);

const BRUSHING = [
  { value: "low", label: "Rarely" },
  { value: "weekly", label: "Weekly" },
  { value: "high", label: "Most days" },
] as const;

/** Who the pet gets along with, and what a normal day takes. */
export function AtHomeStep({ draft, onEdit }: Omit<StepProps, "errors">) {
  const { maxAloneHours: alone } = draft;
  const stepAlone = (by: number) =>
    onEdit({
      maxAloneHours: Math.min(MAX_ALONE_HOURS, Math.max(0, alone + by)),
    });
  return (
    <div className={styles.life}>
      <div>
        {COMPANY.map(({ field, question }) => (
          <WordChoice
            key={field}
            inline
            question={question}
            options={ANSWERS}
            value={draft[field]}
            onValueChange={(value) => onEdit({ [field]: value })}
          />
        ))}
      </div>
      <div className={styles.alone}>
        <span className={ask.question}>Can be left alone for</span>
        <Counter less="One hour less" more="One hour more" onStep={stepAlone}>
          <output>
            {alone} {alone === 1 ? "hour" : "hours"}
          </output>
        </Counter>
      </div>
      {usualFor(draft.breed) && (
        <p className={styles.hint}>
          The next three are usual for the breed. Change what’s off.
        </p>
      )}
      <PawScale
        question="Walks and play each day"
        hours={draft.exerciseHours}
        onHoursChange={(exerciseHours) => onEdit({ exerciseHours })}
      />
      <WordChoice
        question="Energy"
        options={ENERGY}
        value={draft.energy}
        onValueChange={(energy) => onEdit({ energy })}
      />
      <WordChoice
        question="Needs brushing"
        options={BRUSHING}
        value={draft.grooming}
        onValueChange={(grooming) => onEdit({ grooming })}
      />
    </div>
  );
}
