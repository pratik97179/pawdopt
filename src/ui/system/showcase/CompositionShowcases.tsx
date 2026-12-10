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
