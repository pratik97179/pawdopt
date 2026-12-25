import { Showcase } from "../../showcase/Showcase";
import { Action } from "../../primitives/Action/Action";
import { EmptyState } from "./EmptyState";

/** Gallery entry for EmptyState. */
export function EmptyStateShowcase() {
  return (
    <Showcase
      name="EmptyState"
      purpose="A pet's print on a small stack, one sentence and one next step; StatusPage puts it on a full page."
      tokens={["font-print", "space-zone", "shadow-float", "motion-spring-liquid"]}
    >
      <Showcase.Example label="with photo and action">
        <EmptyState
          message="Not a whisker matches those filters."
          photo={{ src: "/seed/1574158622682-e40e69881006-800.webp", alt: "A tabby cat looking away" }}
        >
          <Action href="/pets" emphasis="secondary">
            Browse pets
          </Action>
        </EmptyState>
      </Showcase.Example>
    </Showcase>
  );
}
