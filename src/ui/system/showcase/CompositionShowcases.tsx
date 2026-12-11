import { ConfirmDialogShowcase } from "../compositions/ConfirmDialog/ConfirmDialog.showcase";
import { DialogShowcase } from "../compositions/Dialog/Dialog.showcase";
import { EmptyStateShowcase } from "../compositions/EmptyState/EmptyState.showcase";
import { LightboxShowcase } from "../compositions/Lightbox/Lightbox.showcase";
import { SheetShowcase } from "../compositions/Sheet/Sheet.showcase";
import { ToasterShowcase } from "../compositions/Toaster/Toaster.showcase";
import { ChipSetShowcase } from "../compositions/ChipSet/ChipSet.showcase";
import { DropdownShowcase } from "../compositions/Dropdown/Dropdown.showcase";
import { FacetChoiceShowcase } from "../compositions/FacetChoice/FacetChoice.showcase";
import { FieldShowcase } from "../compositions/Field/Field.showcase";
import { SegmentsShowcase } from "../compositions/Segments/Segments.showcase";
import { SentenceChoiceShowcase } from "../compositions/SentenceChoice/SentenceChoice.showcase";
import { TileSetShowcase } from "../compositions/TileSet/TileSet.showcase";
import { ShowcaseGroups } from "./ShowcaseGroups";

const groups = [
  { title: "Fields", entries: [FieldShowcase, DropdownShowcase] },
  {
    title: "Choices",
    entries: [SegmentsShowcase, ChipSetShowcase, TileSetShowcase],
  },
  { title: "Bursts", entries: [SentenceChoiceShowcase, FacetChoiceShowcase] },
  {
    title: "Overlays",
    entries: [DialogShowcase, ConfirmDialogShowcase, SheetShowcase, LightboxShowcase],
  },
  { title: "Feedback", entries: [ToasterShowcase, EmptyStateShowcase] },
] as const;

/** Every composition's showcase entry, grouped by job. */
export function CompositionShowcases() {
  return (
    <ShowcaseGroups
      id="compositions-title"
      title="Compositions"
      groups={groups}
    />
  );
}
