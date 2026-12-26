import Link from "next/link";
import { Count } from "@/ui/system/primitives/Count/Count";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import styles from "./SeeBox.module.css";

/**
 * A cardboard box of pets that opens the list of every one that fits.
 * @param count how many pets fit, or null while they are counted
 * @param href where they are listed
 */
export function SeeBox({ count, href }: Readonly<{ count: number | null; href: string }>) {
  return (
    <Link href={href} className={styles.box} data-clear>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed art, already sized */}
      <img src="/stage/box-back.webp" alt="" loading="lazy" draggable={false} />
      <span className={styles.heap} aria-hidden="true">
        <span>
          <Sticker name="pets/saffron" sizes="8rem" />
        </span>
        <span>
          <Sticker name="pets/bao" sizes="8rem" />
        </span>
        <span>
          <Sticker name="pets/moti" sizes="8rem" />
        </span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed art, already sized */}
      <img src="/stage/box-front.webp" alt="" loading="lazy" draggable={false} />
      <span className={`${styles.words} cutout`}>
        See {count === null ? <Placeholder width="1.3em" height="0.8em" /> : <Count value={count} />}{" "}
        {count === 1 ? "pet" : "pets"}
      </span>
    </Link>
  );
}
