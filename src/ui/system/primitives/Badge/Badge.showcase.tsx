import { Showcase } from "../../showcase/Showcase";
import { Badge } from "./Badge";

/** Gallery entry for Badge. */
export function BadgeShowcase() {
  return (
    <Showcase
      name="Badge"
      purpose="A short status or trait label."
      tokens={["text-caption-*", "round-pill", "color-well, accent-wash, positive-wash"]}
    >
      <Showcase.Example label="tone, icon">
        <Badge>Good with kids</Badge>
        <Badge tone="accent">2 years</Badge>
        <Badge tone="positive" icon="shield-check">
          Verified
        </Badge>
      </Showcase.Example>
    </Showcase>
  );
}
