import { Showcase } from "../../showcase/Showcase";
import { Photo } from "./Photo";

const src = "/seed/1587300003388-59208cc962cb-1600.webp";

/** Gallery entry for Photo. */
export function PhotoShowcase() {
  return (
    <Showcase
      name="Photo"
      purpose="A responsive photo that covers its frame; sets its own height from `ratio`, or fills its parent."
      tokens={["round-*", "color-well-deep"]}
      aria="`alt` is required; pass an empty string only when the photo repeats nearby text."
    >
      <Showcase.Example label="ratio 4/5 round print, 1/1 round card">
        <span style={{ width: "12rem" }}>
          <Photo src={src} alt="A dog on a sofa" sizes="12rem" ratio="4/5" round="print" />
        </span>
        <span style={{ width: "8rem" }}>
          <Photo src={src} alt="A dog on a sofa, square" sizes="8rem" ratio="1/1" round="card" />
        </span>
      </Showcase.Example>
    </Showcase>
  );
}
