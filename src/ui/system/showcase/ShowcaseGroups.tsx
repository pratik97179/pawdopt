import type { ComponentType } from "react";
import { Stack } from "../primitives/Stack/Stack";
import { Text } from "../primitives/Text/Text";

/**
 * A titled gallery section of showcase entries, grouped by job.
 * @param id heading id the section is labelled by
 * @param title the layer's name
 * @param groups entries per job, in order
 */
export function ShowcaseGroups({
  id,
  title,
  groups,
}: Readonly<{
  id: string;
  title: string;
  groups: readonly Readonly<{
    title: string;
    entries: readonly ComponentType[];
  }>[];
}>) {
  return (
    <Stack as="section" gap="zone" aria-labelledby={id}>
      <Text role="heading" id={id}>
        {title}
      </Text>
      {groups.map(({ title: job, entries }) => (
        <Stack as="section" key={job} gap="block" aria-label={job}>
          <Text role="subheading" as="h3" tone="ink-soft">
            {job}
          </Text>
          {entries.map((Entry, i) => (
            <Entry key={i} />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
