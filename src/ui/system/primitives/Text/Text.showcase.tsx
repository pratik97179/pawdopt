import { textRoles } from "../../foundations/tokens/tokens";
import { Showcase } from "../../showcase/Showcase";
import { Stack } from "../Stack/Stack";
import { Text } from "./Text";

/** Gallery entry for Text. */
export function TextShowcase() {
  return (
    <Showcase
      name="Text"
      purpose="Text in one type role; the element follows the role unless `as` overrides it."
      tokens={["text-{role}-*", "face-voice", "color-ink*", "color-accent-ink"]}
    >
      <Showcase.Example label="Roles">
        <Stack gap="near">
          {textRoles.map((role) => (
            <Text key={role} role={role} as="p">
              {role}: Meet Sheru
            </Text>
          ))}
        </Stack>
      </Showcase.Example>
      <Showcase.Example label="Tones">
        <Text tone="ink">ink</Text>
        <Text tone="ink-soft">ink-soft</Text>
        <Text tone="ink-quiet">ink-quiet</Text>
        <Text tone="accent-ink">accent-ink</Text>
        <Text tone="positive">positive</Text>
        <Text tone="critical">critical</Text>
      </Showcase.Example>
    </Showcase>
  );
}
