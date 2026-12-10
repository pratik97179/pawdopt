import type { PetProfile } from "@/application/ports/PetRepository";
import { Badge } from "@/ui/system/primitives/Badge/Badge";
import { headerPills } from "./profileCopy";
import { ShareButton } from "./ShareButton";
import styles from "./PetHeader.module.css";

/** Name, key facts and the share action. */
export function PetHeader({ pet }: Readonly<{ pet: PetProfile }>) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className="type-title-1">{pet.name}</h1>
        <ul className={styles.pills}>
          {headerPills(pet).map(({ text, warm }) => (
            <li key={text}>
              <Badge tone={warm ? "accent" : "neutral"}>{text}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <ShareButton title={`Meet ${pet.name} on Pawdopt`} />
    </header>
  );
}
