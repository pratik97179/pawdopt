import { useId } from "react";
import { MAX_AGE_YEARS, MAX_WEIGHT_KG } from "@/domain/pet/listingLimits";
import ask from "./ask.module.css";
import { sizeFor, usualFor } from "./breeds";
import { Counter, CounterInput } from "./Counter";
import { StampChoice, type Stamp } from "./StampChoice";
import type { StepProps } from "./stepProps";
import { WordChoice } from "./WordChoice";
import styles from "./ListPetForm.module.css";

type Fact =
  | "vaccinated"
  | "neutered"
  | "microchipped"
  | "flatFriendly"
  | "houseTrained";

const STAMPS: readonly Stamp<Fact>[] = [
  { key: "vaccinated", label: "Vaccinated", icon: "syringe", ink: "#f0c96a", turn: "-3deg" },
  { key: "neutered", label: "Spayed or neutered", icon: "shield-check", ink: "#f3a583", turn: "2deg" },
  { key: "microchipped", label: "Has an ID chip", icon: "doc", ink: "#a9c3a0", turn: "-1.5deg" },
  { key: "flatFriendly", label: "Fine in a flat", icon: "flat", ink: "#a9c6d6", turn: "2deg" },
  { key: "houseTrained", label: "House-trained", icon: "home", ink: "#f0c96a", turn: "-2deg" },
];

const AGE_UNITS = [
  { value: "years", label: "years" },
  { value: "months", label: "months" },
] as const;

/** Below this a kilo is too big a step for a cat. */
const LIGHT_KG = 10;

/** Age, weight and the facts an owner can tick off. */
export function HealthStep({ draft, errors, onEdit }: StepProps) {
  const id = useId();
  const { age, weightKg, species, breed } = draft;

  const stepAge = (by: number) =>
    onEdit({ age: String(Math.min(MAX_AGE_YEARS, Math.max(0, +age + by))) });
  const stepWeight = (by: number) => {
    const step = species === "cat" && +weightKg + Math.min(by, 0) < LIGHT_KG ? 0.5 : 1;
    const weight = Math.min(MAX_WEIGHT_KG, Math.max(step, +weightKg + by * step));
    onEdit({ weightKg: String(Math.round(weight * 10) / 10) });
  };
  const describe = (field: string) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}` : undefined,
  });
  const error = (field: string) =>
    errors[field] && (
      <p id={`${id}-${field}`} className={ask.error}>
        {errors[field]}
      </p>
    );
  const usual = usualFor(breed);
  const size =
    species && +weightKg > 0 ? `A ${sizeFor(species, +weightKg)} ${species}. ` : "";

  return (
    <>
      <div
        className={styles.age}
        data-field="age"
        data-invalid={errors.age ? true : undefined}
      >
        <span className={ask.question}>Age, a best guess is fine</span>
        <Counter
          less="Younger"
          more="Older"
          onStep={stepAge}
          after={
            <WordChoice
              quiet
              question="Age in"
              options={AGE_UNITS}
              value={draft.ageUnit}
              onValueChange={(ageUnit) => onEdit({ ageUnit })}
            />
          }
        >
          <CounterInput
            id={`${id}-age-input`}
            aria-label="Age"
            value={age}
            onValueChange={(value) => onEdit({ age: value })}
            {...describe("age")}
          />
        </Counter>
        {error("age")}
      </div>
      <div
        className={styles.weight}
        data-field="weightKg"
        data-invalid={errors.weightKg ? true : undefined}
      >
        <span className={ask.question}>Weight</span>
        <Counter less="Lighter" more="Heavier" onStep={stepWeight} after="kg">
          <CounterInput
            id={`${id}-weight-input`}
            decimal
            aria-label="Weight in kilograms"
            value={weightKg}
            onValueChange={(value) => onEdit({ weightKg: value })}
            {...describe("weightKg")}
          />
        </Counter>
        <p className={styles.hint}>
          {size}
          {usual && String(usual.weightKg) === weightKg
            ? "Usual for the breed."
            : "A best guess is fine."}
        </p>
        {error("weightKg")}
      </div>
      <div className={styles.facts}>
        <StampChoice
          legend="Tap everything that’s true"
          stamps={STAMPS}
          values={draft}
          onToggle={(key, on) => onEdit({ [key]: on })}
        />
      </div>
    </>
  );
}
