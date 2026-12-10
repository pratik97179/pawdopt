import { Showcase } from "../../showcase/Showcase";
import { Surface } from "../Surface/Surface";
import { Stack } from "./Stack";

const Block = ({ label }: Readonly<{ label: string }>) => (
  <Surface tone="well" round="control" padding="near">
    {label}
  </Surface>
);

/** Gallery entry for Stack. */
export function StackShowcase() {
  return (
    <Showcase
      name="Stack"
      purpose="Children in a column with one gap; the only source of vertical spacing between siblings."
      tokens={["space-hug … space-edge", "space-1 … space-16"]}
    >
      <Showcase.Example label="gap: hug, group, block">
        {(["hug", "group", "block"] as const).map((gap) => (
          <Stack key={gap} gap={gap}>
            <Block label={gap} />
            <Block label={gap} />
            <Block label={gap} />
          </Stack>
        ))}
      </Showcase.Example>
      <Showcase.Example label="align: start, center, end">
        {(["start", "center", "end"] as const).map((align) => (
          <Stack key={align} gap="near" align={align}>
            <Block label={align} />
            <Block label="a longer block" />
          </Stack>
        ))}
      </Showcase.Example>
    </Showcase>
  );
}
