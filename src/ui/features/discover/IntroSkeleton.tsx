import { Action } from "@/ui/system/primitives/Action/Action";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { BlankScene, BlankSentence } from "./BlankHome";
import styles from "./DiscoverHero.module.css";
import note from "./HomeNote.module.css";

/** The note with its words and stickers, while the answers, count and location load. */
export function IntroSkeleton() {
  return (
    <div className={styles.intro} inert>
      <div className={styles.place}>
        <Action size="small" tint="sky" sticker="place">
          <Placeholder width="5rem" />
        </Action>
      </div>
      <div className={note.note}>
        <div className={note.sentence}>
          <BlankSentence />
        </div>
        <div className={note.scene}>
          <BlankScene />
        </div>
        <div className={note.all}>
          <Action size="small">
            See <Placeholder width="1.5rem" /> pets
          </Action>
        </div>
      </div>
    </div>
  );
}
