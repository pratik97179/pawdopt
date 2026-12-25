import { WAITING_PILL_DAYS, type PetCardData } from "@/ui/pets/petCard";
import { Action } from "@/ui/system/primitives/Action/Action";
import { IconAction } from "@/ui/system/primitives/IconAction/IconAction";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import styles from "./CardBack.module.css";

/**
 * What is written on the back of a pet's photo card: who it is, what living with it is like,
 * how long it has waited, and the way to its page. The card itself handles being turned back.
 * @param pet card content
 * @param onProfile called as the profile link is followed
 */
export function CardBack({ pet, onProfile }: Readonly<{ pet: PetCardData; onProfile?: () => void }>) {
  return (
    <div className={styles.back}>
      <div>
        <h2 className={styles.name}>{pet.name}</h2>
        <p className={styles.about}>{pet.about}</p>
      </div>
      {pet.facts.length > 0 && (
        <ul aria-label="Good to know" className={styles.facts}>
          {pet.facts.map(({ text, sticker }) => (
            <li key={text}>
              <span className={styles.sticker}>
                <Sticker name={sticker} sizes="4rem" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      )}
      <div className={styles.foot}>
        <Action
          href={`/pets/${pet.id}`}
          size="small"
          aria-label={`${pet.name}'s profile`}
          onClick={onProfile}
        >
          Profile
        </Action>
        {pet.waitingDays >= WAITING_PILL_DAYS && (
          <p className={styles.waiting}>
            {pet.waitingDays} days waiting<span className={styles.home}> for a home</span>
          </p>
        )}
        <IconAction icon="undo" label="Turn the card back" size="small" tint="sky" />
      </div>
    </div>
  );
}
