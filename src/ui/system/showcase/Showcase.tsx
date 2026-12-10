import type { ReactNode } from "react";
import { Stack } from "../primitives/Stack/Stack";
import { Text } from "../primitives/Text/Text";
import styles from "./Showcase.module.css";

type ShowcaseProps = Readonly<{
  name: string;
  purpose: string;
  tokens: readonly string[];
  keyboard?: readonly (readonly [key: string, effect: string])[];
  aria?: string;
  children: ReactNode;
}>;

/**
 * One gallery entry: what the component is for, live examples, and its
 * keyboard, ARIA and token contract.
 * @param name component name as imported
 * @param purpose the semantic job, in one sentence
 * @param tokens tokens the component reads
 * @param keyboard key and what it does, for interactive components
 * @param aria the accessibility contract
 */
export function Showcase({
  name,
  purpose,
  tokens,
  keyboard,
  aria,
  children,
}: ShowcaseProps) {
  return (
    <Stack as="article" gap="cluster" className={styles.entry} id={name}>
      <Stack gap="hug">
        <Text role="subheading" as="h4">
          {name}
        </Text>
        <Text role="note" tone="ink-soft">
          {purpose}
        </Text>
      </Stack>
      <Stack gap="block">{children}</Stack>
      <dl className={styles.contract}>
        {keyboard && (
          <>
            <dt>Keyboard</dt>
            <dd>
              {keyboard.map(([key, effect]) => (
                <span key={key}>
                  <kbd>{key}</kbd> {effect}
                </span>
              ))}
            </dd>
          </>
        )}
        {aria && (
          <>
            <dt>ARIA</dt>
            <dd>{aria}</dd>
          </>
        )}
        <dt>Tokens</dt>
        <dd>
          {tokens.map((token) => (
            <code key={token}>{token}</code>
          ))}
        </dd>
      </dl>
    </Stack>
  );
}

/**
 * A labelled group of examples inside a showcase entry.
 * @param label what the examples vary, such as "Emphasis"
 */
function Example({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <Stack gap="near">
      <Text role="caption" tone="ink-quiet">
        {label}
      </Text>
      <div className={styles.examples}>{children}</div>
    </Stack>
  );
}

Showcase.Example = Example;
