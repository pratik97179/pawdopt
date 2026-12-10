import type { PetProfile } from "@/application/ports/PetRepository";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { MobileActionBar } from "@/ui/design-system/layout/MobileActionBar";
import { StickyPanel } from "@/ui/design-system/layout/StickyPanel";
import { Action } from "@/ui/system/primitives/Action/Action";
import { feeLabel, replyLabel } from "./profileCopy";
import styles from "./ApplyPanel.module.css";

/** Why applying is closed, or null while the pet is open to applications. */
function closedNote(pet: PetProfile): string | null {
  if (pet.status === "reserved")
    return `Another family is meeting ${pet.name}.`;
  if (pet.status === "adopted") return `${pet.name} has found a home.`;
  return null;
}

function ApplyButton({ pet }: Readonly<{ pet: PetProfile }>) {
  return (
    <Action
      href={`/pets/${pet.id}/apply`}
      size="large"
      fit="fill"
      disabled={closedNote(pet) !== null}
    >
      Apply to adopt
    </Action>
  );
}

/** Fee, the apply action and what happens next. */
export function ApplyPanel({ pet }: Readonly<{ pet: PetProfile }>) {
  const note = closedNote(pet);
  const steps = [
    { title: "Adopter profile", detail: "About three minutes" },
    { title: "Application", detail: "Takes about a minute" },
    {
      title: "Shelter review",
      detail: `Usually ${replyLabel(pet.shelter.typicalReplyHours)}`,
    },
    { title: "Visit and pickup", detail: `At ${pet.shelter.name}` },
  ];

  return (
    <>
      <StickyPanel label={`Adopt ${pet.name}`}>
        <p className={styles.fee}>
          <b>{feeLabel(pet.feeInr)}</b> adoption fee
        </p>
        {pet.feeIncludes && (
          <p className={styles.includes}>{pet.feeIncludes}</p>
        )}
        <ApplyButton pet={pet} />
        <p className={styles.note}>
          {note ?? "You won't pay anything until pickup."}
        </p>
        <ol className={styles.steps} aria-label="What happens next">
          {steps.map(({ title, detail }, index) => (
            <li key={title} aria-current={index === 0 ? "step" : undefined}>
              <span className={styles.dot}>
                {index === 0 && <Icon name="arrow-right" size={16} />}
              </span>
              <div>
                <b>{title}</b>
                <span>{detail}</span>
              </div>
            </li>
          ))}
        </ol>
      </StickyPanel>
      <MobileActionBar label="Apply">
        <p className={styles.fee}>
          <b>{feeLabel(pet.feeInr)}</b>
        </p>
        <div className={styles.barAction}>
          <ApplyButton pet={pet} />
        </div>
      </MobileActionBar>
    </>
  );
}
