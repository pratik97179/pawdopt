import { Icon } from "../icons/Icon";
import { Avatar } from "../primitives/Avatar";
import { AvatarStack } from "../primitives/AvatarStack";
import { Button } from "../primitives/Button";
import { IconButton } from "../primitives/IconButton";
import { Pill } from "../primitives/Pill";
import { RoundAction } from "../primitives/RoundAction";
import styles from "./gallery.module.css";
import { Section } from "./Section";

const variants = ["primary", "secondary", "ghost", "danger"] as const;
const states = [
  { name: "default" },
  { name: "hover", state: "hover" },
  { name: "pressed", state: "pressed" },
  { name: "focus-visible", state: "focus" },
  { name: "disabled", disabled: true },
  { name: "loading", loading: true },
] as const;
const people = [
  { name: "Asha Rao", src: "/seed/1495360010541-f48722b34f7d-320.webp" },
  { name: "Ben Ito" },
  { name: "Chloe Wu" },
  { name: "Dev Patel" },
  { name: "Esi Mensah" },
];

/** Button, IconButton, RoundAction, Pill and Avatar in every variant and state. */
export function PrimitivesSection() {
  return (
    <Section title="Primitives">
      {variants.map((variant) => (
        <div key={variant} className={styles.matrix}>
          <span className={styles.value}>Button {variant}</span>
          <div className={styles.row}>
            {states.map((s) => (
              <Button key={s.name} variant={variant} {...s}>
                {s.name}
              </Button>
            ))}
          </div>
        </div>
      ))}
      <div className={styles.matrix}>
        <span className={styles.value}>Button sizes, link and block</span>
        <div className={styles.row}>
          <Button size="md">Medium 48</Button>
          <Button size="lg">Large 56</Button>
          <Button href="#primitives" variant="secondary">
            As link
          </Button>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>IconButton</span>
        <div className={styles.row}>
          {states.slice(0, 5).map((s) => (
            <IconButton
              key={s.name}
              aria-label={`Search, ${s.name}`}
              state={"state" in s ? s.state : undefined}
              disabled={"disabled" in s}
            >
              <Icon name="search" />
            </IconButton>
          ))}
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>RoundAction</span>
        <div className={styles.row}>
          {states.slice(0, 5).map((s) => (
            <RoundAction
              key={s.name}
              aria-label={`Skip, ${s.name}`}
              state={"state" in s ? s.state : undefined}
              disabled={"disabled" in s}
            >
              <Icon name="x" />
            </RoundAction>
          ))}
          <RoundAction aria-label="Save pet" tone="accent">
            <Icon name="heart" />
          </RoundAction>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Pill</span>
        <div className={styles.row}>
          <Pill>Neutral</Pill>
          <Pill variant="positive" icon="check">
            Positive
          </Pill>
          <Pill variant="warm" icon="heart">
            Warm
          </Pill>
          <span className={styles.photoBackdrop}>
            <Pill variant="glass" icon="paw">
              Glass
            </Pill>
          </span>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Avatar and AvatarStack</span>
        <div className={styles.row}>
          <Avatar name="Asha Rao" src={people[0].src} size={48} />
          <Avatar name="Ben Ito" size={48} />
          <AvatarStack people={people.slice(0, 3)} />
          <AvatarStack people={people} />
        </div>
      </div>
    </Section>
  );
}
