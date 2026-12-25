import { Showcase } from "../../showcase/Showcase";
import { Badge } from "../Badge/Badge";
import { Row } from "./Row";

const traits = ["Good with kids", "House-trained", "Loves walks", "Calm", "Vaccinated"];

/** Gallery entry for Row. */
export function RowShowcase() {
  return (
    <Showcase
      name="Row"
      purpose="Children in a line with one gap; wraps when told to."
      tokens={["space-hug … space-edge", "space-1 … space-16"]}
    >
      <Showcase.Example label="gap near, wrap">
        <Row gap="near" wrap>
          {traits.map((trait) => (
            <Badge key={trait}>{trait}</Badge>
          ))}
        </Row>
      </Showcase.Example>
    </Showcase>
  );
}
