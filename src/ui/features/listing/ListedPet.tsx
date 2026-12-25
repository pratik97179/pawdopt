import Image from "next/image";
import { Action } from "@/ui/system/primitives/Action/Action";
import type { Draft } from "./listingDraft";
import styles from "./ListedPet.module.css";

/** Tells the owner their pet is up, showing the print people will see. */
export function ListedPet({ id, draft }: Readonly<{ id: string; draft: Draft }>) {
  const { name, breed, sex, photos, area } = draft;
  return (
    <section className={styles.listed} role="status">
      <h1>
        {name.trim()} {sex === "mixed" ? "are" : "is"} listed
      </h1>
      <div className={styles.print}>
        <div className={styles.photo}>
          <Image src={photos[0].url} alt="" fill unoptimized />
        </div>
        <b>{name.trim()}</b>
        <span>{breed.trim()}</span>
        <span>{area?.name}</span>
      </div>
      <div className={styles.actions}>
        <Action href={`/pets/${id}`}>See their page</Action>
        <Action href="/my-pets" emphasis="secondary">
          My pets
        </Action>
      </div>
    </section>
  );
}
