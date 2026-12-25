import Link from "next/link";
import type { Species } from "@/domain/pet/Pet";
import { Lettering } from "./Lettering";
import styles from "./MeetSticker.module.css";

/** What a pet of each kind would come running for. */
const TOYS = { cat: ["yarn", "mouse"], dog: ["ball", "bone"] } as const;
/** Width of the words beside the toy, in units. */
const ROOM = 244;

/**
 * The way to a pet's page: a toy sticker for its kind with the words cut out beside it. Each pet
 * always has the same toy.
 * @param id the pet, which decides between its kind's toys
 * @param name the pet's name
 * @param species its kind
 * @param href the pet's page
 * @param onFollow called as the link is followed
 */
export function MeetSticker({
  id,
  name,
  species,
  href,
  onFollow,
}: Readonly<{
  id: string;
  name: string;
  species: Species;
  href: string;
  onFollow: () => void;
}>) {
  const toy = TOYS[species][id.charCodeAt(id.length - 1) % 2]!;
  return (
    <Link href={href} className={styles.meet} aria-label={`Meet ${name}`} onClick={onFollow}>
      <span className={styles.toy} style={{ backgroundImage: `url(/stage/${toy}.webp)` }} />
      <Lettering words={`Meet ${name}`} tint="coral" room={ROOM} />
    </Link>
  );
}
