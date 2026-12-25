import { ActionShowcase } from "../primitives/Action/Action.showcase";
import { AvatarShowcase } from "../primitives/Avatar/Avatar.showcase";
import { BadgeShowcase } from "../primitives/Badge/Badge.showcase";
import { CheckboxShowcase } from "../primitives/Checkbox/Checkbox.showcase";
import { GridShowcase } from "../primitives/Grid/Grid.showcase";
import { IconShowcase } from "../primitives/Icon/Icon.showcase";
import { IconActionShowcase } from "../primitives/IconAction/IconAction.showcase";
import { PhotoShowcase } from "../primitives/Photo/Photo.showcase";
import { PlaceholderShowcase } from "../primitives/Placeholder/Placeholder.showcase";
import { RangeShowcase } from "../primitives/Range/Range.showcase";
import { RowShowcase } from "../primitives/Row/Row.showcase";
import { SpinnerShowcase } from "../primitives/Spinner/Spinner.showcase";
import { StackShowcase } from "../primitives/Stack/Stack.showcase";
import { SurfaceShowcase } from "../primitives/Surface/Surface.showcase";
import { SwitchShowcase } from "../primitives/Switch/Switch.showcase";
import { TextShowcase } from "../primitives/Text/Text.showcase";
import { TextAreaShowcase } from "../primitives/TextArea/TextArea.showcase";
import { TextInputShowcase } from "../primitives/TextInput/TextInput.showcase";
import { ShowcaseGroups } from "./ShowcaseGroups";

const groups = [
  {
    title: "Type and layout",
    entries: [
      TextShowcase,
      StackShowcase,
      RowShowcase,
      GridShowcase,
      SurfaceShowcase,
    ],
  },
  {
    title: "Actions",
    entries: [ActionShowcase, IconActionShowcase, IconShowcase],
  },
  {
    title: "Inputs",
    entries: [
      TextInputShowcase,
      TextAreaShowcase,
      CheckboxShowcase,
      SwitchShowcase,
      RangeShowcase,
    ],
  },
  { title: "Media", entries: [AvatarShowcase, PhotoShowcase] },
  {
    title: "Feedback",
    entries: [BadgeShowcase, SpinnerShowcase, PlaceholderShowcase],
  },
] as const;

/** Every primitive's showcase entry, grouped by job. */
export function PrimitiveShowcases() {
  return (
    <ShowcaseGroups id="primitives-title" title="Primitives" groups={groups} />
  );
}
