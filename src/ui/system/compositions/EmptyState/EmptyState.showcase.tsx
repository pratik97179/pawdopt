import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { EmptyState } from "./EmptyState";

/** Gallery entry for EmptyState. */
export function EmptyStateShowcase() {
  return (
    <Showcase
      name="EmptyState"
      purpose="One sentence, an optional small photo and one next step; StatusPage puts it on a full page."
      tokens={["text-subheading", "space-zone, cluster", "round-control"]}
    >
      <Showcase.Example label="with photo and action">
        <EmptyState
          message="Not a whisker matches those filters."
          photo={{ src: "/seed/1477884213360-7e9d7dcc1e48-320.webp", alt: "A resting dog" }}
        >
          <Action href="/pets" emphasis="secondary">
            Browse pets
          </Action>
        </EmptyState>
      </Showcase.Example>
    </Showcase>
  );
}
