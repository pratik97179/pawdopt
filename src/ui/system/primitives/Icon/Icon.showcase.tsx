import { Showcase } from "../../showcase/Showcase";
import { Icon } from "./Icon";
import { iconNames } from "./names";

/** Gallery entry for Icon. */
export function IconShowcase() {
  return (
    <Showcase
      name="Icon"
      purpose="Line icon on a 24px grid in the current text colour; hidden from assistive tech unless titled."
      tokens={["currentColor"]}
      aria="Decorative by default (aria-hidden). Pass `title` when the icon is the only content carrying meaning."
    >
      <Showcase.Example label={`${iconNames.length} icons`}>
        {iconNames.map((name) => (
          <Icon key={name} name={name} title={name} />
        ))}
      </Showcase.Example>
      <Showcase.Example label="sizes 16, 20, 24 and filled">
        <Icon name="heart" size={16} />
        <Icon name="heart" size={20} />
        <Icon name="heart" />
        <Icon name="heart" filled />
      </Showcase.Example>
    </Showcase>
  );
}
