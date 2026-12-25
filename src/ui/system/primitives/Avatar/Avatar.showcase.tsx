import { Showcase } from "../../showcase/Showcase";
import { Avatar } from "./Avatar";

/** Gallery entry for Avatar. */
export function AvatarShowcase() {
  return (
    <Showcase
      name="Avatar"
      purpose="A round picture of a person or organisation, with initials when there is no image."
      tokens={["space-10, space-16", "round-pill", "color-accent-wash, accent-ink"]}
      aria="Initials are a role=img named by `name`; an image uses `name` as alt. Inside a named control, pass aria-hidden."
    >
      <Showcase.Example label="regular, large, image">
        <Avatar name="Asha Rao" />
        <Avatar name="Happy Paws Shelter" size="large" />
        <Avatar name="Sheru" src="/seed/1530281700549-e82e7bf110d6-800.webp" size="large" />
      </Showcase.Example>
    </Showcase>
  );
}
