import Link from "next/link";
import { SpeciesPicker } from "@/ui/features/browse/SpeciesPicker";
import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import styles from "./page.module.css";

/** Heading, "List a pet" and the species row. Needs no pets, so it also stands over the loading page. */
export function PetsHead() {
  return (
    <header className={styles.head}>
      <h1 id="browse-title" tabIndex={-1} className={styles.heading}>
        Every pet looking for a home
      </h1>
      <Link href="/pets/new" className={`${press} ${styles.list}`}>
        <DoodleWord sticker="list" tint="sun" stacked>
          List a pet
        </DoodleWord>
      </Link>
      <div className={styles.species}>
        <SpeciesPicker />
      </div>
    </header>
  );
}
