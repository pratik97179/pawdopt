import { Showcase } from "../../showcase/Showcase";
import { Action, type Emphasis } from "./Action";

const emphases: readonly Emphasis[] = ["primary", "secondary", "raised", "quiet"];

/** Gallery entry for Action. */
export function ActionShowcase() {
  return (
    <Showcase
      name="Action"
      purpose="The one text action: a button, or a next/link when given href. Press and hover are built in."
      tokens={[
        "size-control, size-control-large",
        "round-pill",
        "color-ink, ink-deep, well, well-deep, card, critical",
        "shadow-float",
        "motion-scale-press",
        "motion-spring-snappy",
      ]}
      keyboard={[
        ["Tab", "focus"],
        ["Enter / Space", "activate (Enter only for links)"],
      ]}
      aria="Native button or link. `pending` sets aria-busy and keeps focus and width; a disabled link drops its href and sets aria-disabled."
    >
      <Showcase.Example label="emphasis">
        {emphases.map((emphasis) => (
          <Action key={emphasis} emphasis={emphasis}>
            {emphasis}
          </Action>
        ))}
      </Showcase.Example>
      <Showcase.Example label="intent critical">
        {emphases.map((emphasis) => (
          <Action key={emphasis} emphasis={emphasis} intent="critical">
            Remove
          </Action>
        ))}
      </Showcase.Example>
      <Showcase.Example label="size large, icon, link">
        <Action size="large" href="/pets">
          Browse pets
        </Action>
        <Action emphasis="secondary" icon="share">
          Share
        </Action>
      </Showcase.Example>
      <Showcase.Example label="pending, disabled">
        <Action pending>Saving</Action>
        <Action emphasis="secondary" pending>
          Show more
        </Action>
        <Action disabled>Apply to adopt</Action>
        <Action href="/pets" disabled>
          Disabled link
        </Action>
      </Showcase.Example>
    </Showcase>
  );
}
