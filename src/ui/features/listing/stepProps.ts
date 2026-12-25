import type { Draft, DraftErrors } from "./listingDraft";

/** What every step of the listing form takes. */
export type StepProps = Readonly<{
  draft: Draft;
  errors: DraftErrors;
  onEdit: (patch: Partial<Draft>) => void;
}>;
