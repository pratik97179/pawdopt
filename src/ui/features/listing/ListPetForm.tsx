"use client";

import { useRef, useState, useTransition } from "react";
import type { AreaPoint } from "@/application/ports/AreaRepository";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { AreaStep } from "./AreaStep";
import { AtHomeStep } from "./AtHomeStep";
import { HealthStep } from "./HealthStep";
import { ListedPet } from "./ListedPet";
import { ListingDock } from "./ListingDock";
import {
  emptyDraft,
  LAST_STEP,
  listingFormData,
  missingAnswers,
  stepOf,
  withUsualAnswers,
  type Draft,
  type DraftErrors,
  type DraftField,
} from "./listingDraft";
import type { ListingResult } from "./listingState";
import { PetPrint } from "./PetPrint";
import { SpeciesChoice } from "./SpeciesChoice";
import { StoryStep } from "./StoryStep";
import { useSpread } from "./useSpread";
import { WordChoice } from "./WordChoice";
import styles from "./ListPetForm.module.css";

const FAILED = "Your listing didn't save. Check your connection and try again.";

const SEXES = [
  { value: "female", label: "Girl" },
  { value: "male", label: "Boy" },
  { value: "mixed", label: "A pair" },
] as const;

/**
 * Lists a pet in four short steps. A wide screen shows them two at a time,
 * side by side; CSS decides which are on screen, so nothing jumps on load.
 * @param area where the member already said they live, if they did
 * @param save stores the listing
 */
export function ListPetForm({
  area,
  save,
}: Readonly<{
  area: AreaPoint | null;
  save: (formData: FormData) => Promise<ListingResult>;
}>) {
  const [draft, setDraft] = useState(() => emptyDraft(area));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [step, setStep] = useState(0);
  const [listedId, setListedId] = useState<string | null>(null);
  const [saving, start] = useTransition();
  const answered = useRef(new Set<DraftField>());
  const form = useRef<HTMLFormElement>(null);
  const spread = useSpread();

  const edit = (patch: Partial<Draft>) => {
    const fields = Object.keys(patch) as DraftField[];
    fields.forEach((field) => answered.current.add(field));
    setDraft((last) => {
      const next = { ...last, ...patch };
      return "breed" in patch ? withUsualAnswers(next, answered.current) : next;
    });
    setErrors((last) => {
      const cleared = "breed" in patch ? [...fields, "species", "weightKg"] : fields;
      return Object.fromEntries(
        Object.entries(last).filter(([field]) => !cleared.includes(field)),
      );
    });
  };

  const showStep = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => {
      scrollTo(0, 0);
      form.current
        ?.querySelector<HTMLElement>(`[data-step="${next}"] h1`)
        ?.focus({ preventScroll: true });
    });
  };

  /** Shows the messages and takes the member to the first one. */
  const point = (found: DraftErrors) => {
    const [first] = Object.keys(found);
    setErrors(found);
    const asked = stepOf(first);
    setStep(spread ? asked - (asked % 2) : asked);
    requestAnimationFrame(() => {
      const question = form.current?.querySelector(`[data-field="${first}"]`);
      question?.scrollIntoView({ block: "center" });
      question
        ?.querySelector<HTMLElement>("input:not([hidden]), textarea, button")
        ?.focus({ preventScroll: true });
    });
  };

  const submit = () =>
    start(async () => {
      const result = await save(listingFormData(draft)).catch(() => null);
      if (result?.ok) {
        setListedId(result.id);
        scrollTo(0, 0);
        return;
      }
      if (result && Object.keys(result.fieldErrors).length) {
        point(result.fieldErrors);
      } else toast(result?.message ?? FAILED);
    });

  const next = () => {
    if (saving) return;
    const shown = spread ? [step - (step % 2), step - (step % 2) + 1] : [step];
    const missing = missingAnswers(draft, shown);
    if (Object.keys(missing).length) point(missing);
    else if (shown.includes(LAST_STEP)) submit();
    else showStep(shown.at(-1)! + 1);
  };
  const back = () => showStep(spread ? 0 : step - 1);

  if (listedId) return <ListedPet id={listedId} draft={draft} />;

  const name = draft.name.trim();
  const shared = { draft, errors, onEdit: edit };
  return (
    <form
      ref={form}
      noValidate
      className={styles.form}
      data-at={step}
      data-one-screen
      aria-busy={saving || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        next();
      }}
    >
      <section data-step={0} className={styles.step}>
        <h1 tabIndex={-1}>Who’s looking for a home?</h1>
        <div className={styles.print}>
          <PetPrint {...shared} />
        </div>
        <div className={styles.kind}>
          <div data-field="species">
            <SpeciesChoice
              value={draft.species}
              error={errors.species}
              onValueChange={(species) => edit({ species })}
            />
          </div>
          <div data-field="sex">
            <WordChoice
              question="Girl or boy?"
              options={SEXES}
              value={draft.sex}
              error={errors.sex}
              onValueChange={(sex) => edit({ sex })}
            />
          </div>
        </div>
      </section>
      <section data-step={1} className={styles.step}>
        <h1 tabIndex={-1}>{name ? `${name}’s` : "Their"} age and health</h1>
        <HealthStep {...shared} />
      </section>
      <section data-step={2} className={styles.step}>
        <h1 tabIndex={-1}>{name || "Your pet"} at home</h1>
        <AtHomeStep {...shared} />
      </section>
      <section data-step={3} className={styles.step}>
        <h1 tabIndex={-1}>Tell people about {name || "your pet"}</h1>
        <StoryStep {...shared} />
        <AreaStep
          {...shared}
          inline={spread}
          shown={step >= (spread ? 2 : LAST_STEP)}
        />
      </section>
      <ListingDock step={step} name={name} saving={saving} onBack={back} />
    </form>
  );
}
