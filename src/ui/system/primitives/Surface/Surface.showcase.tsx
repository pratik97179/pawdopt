import { Showcase } from "../../showcase/Showcase";
import { Surface, type SurfaceTone } from "./Surface";

const tones: readonly SurfaceTone[] = ["canvas", "card", "well", "well-deep", "accent-wash", "veil"];

/** Gallery entry for Surface. */
export function SurfaceShowcase() {
  return (
    <Showcase
      name="Surface"
      purpose="A filled region: background, corners, shadow and padding, all from tokens."
      tokens={["color-canvas, card, well, veil, *-wash", "round-*", "shadow-*", "space-*"]}
    >
      <Showcase.Example label="tone">
        {tones.map((tone) => (
          <Surface key={tone} tone={tone} round="control" padding="group" elevation="rest">
            {tone}
          </Surface>
        ))}
      </Showcase.Example>
      <Showcase.Example label="elevation: rest, float, pop">
        {(["rest", "float", "pop"] as const).map((elevation) => (
          <Surface key={elevation} round="card" padding="block" elevation={elevation}>
            {elevation}
          </Surface>
        ))}
      </Showcase.Example>
    </Showcase>
  );
}
