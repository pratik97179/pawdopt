import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { LOOKS } from "../criteriaLooks";
import { Cabinet } from "./Cabinet";
import { HeldPrint, PHOTO_HEIGHT } from "./HeldPrint";
import { LensHandle } from "./LensHandle";
import lens from "./MapLens.module.css";
import holder from "./PetHolder.module.css";
import name from "./PetName.module.css";
import { SeeBox } from "./SeeBox";
import answers from "./StageAnswers.module.css";
import { StageLayout } from "./StageLayout";
import styles from "./StageSkeleton.module.css";
import pile from "./StampPile.module.css";
import { units } from "./units";

const BLANK_CLIP = "holder-blank";

/** The print with its photo still to come. Who holds it is not known yet either. */
export function BlankPet() {
  return (
    <div className={holder.holder} style={{ width: units(PHOTO_HEIGHT) }}>
      <HeldPrint width={PHOTO_HEIGHT} clip={BLANK_CLIP}>
        <span className={holder.photo} style={{ clipPath: `url(#${BLANK_CLIP})` }}>
          <Placeholder height="100%" />
        </span>
      </HeldPrint>
    </div>
  );
}

/** The cross and the heart, under a name still to come. */
export function BlankName() {
  return (
    <div className={name.block} inert>
      <div className={styles.lines}>
        <Placeholder width={units(220)} height={units(64)} />
        <Placeholder width={units(250)} height={units(20)} />
      </div>
      <div className={name.acts}>
        <span className={name.act}>
          <Sticker name="no" sizes="5rem" />
        </span>
        <span className={name.act}>
          <Sticker name="heart" sizes="5rem" />
        </span>
      </div>
    </div>
  );
}

/** The spot for stamps, as large as with any on it. */
function BlankPile() {
  return (
    <div className={pile.loved} aria-hidden="true">
      <div className={pile.pile} data-none />
      <p className={pile.count}>&nbsp;</p>
    </div>
  );
}

/**
 * One answer with its doodle and the words that lead up to it.
 * @param spot which answer it is
 * @param lead the words before it
 * @param width length of the answer to come, in units
 */
function BlankAnswer({
  spot,
  lead,
  width,
}: Readonly<{ spot: keyof typeof DEFAULT_ANSWERS; lead: string; width: number }>) {
  return (
    <div className={answers.answer} data-spot={spot}>
      <span className={answers.doodle}>
        <Sticker name={LOOKS[DEFAULT_ANSWERS[spot]].sticker} sizes="9rem" />
      </span>
      <span className={answers.said}>
        <span className={answers.lead}>{lead}</span>
        <Placeholder width={units(width)} height={units(34)} />
      </span>
    </div>
  );
}

/** The large Discover page while the first matches load: everything that is always there, its answers and pet to come. */
export function StageSkeleton() {
  return (
    <StageLayout
      answers={
        <>
          <div className={answers.answers} role="status" aria-label="Loading pets" inert>
            <BlankAnswer spot="home" lead="I live in" width={150} />
            <div className={answers.place}>
              <span className={answers.where}>
                <span className={answers.lead}>in</span>
                <Placeholder width={units(180)} height={units(34)} />
              </span>
              <div className={lens.lens} data-lens="closed">
                <LensHandle />
                <div className={lens.glass}>
                  <Placeholder height="100%" round="circle" />
                </div>
              </div>
            </div>
            <BlankAnswer spot="household" lead="with" width={200} />
            <BlankAnswer spot="away" lead="and I'm out" width={190} />
          </div>
          <SeeBox count={null} href="/pets" />
        </>
      }
      pet={<BlankPet />}
      pile={<BlankPile />}
      name={<BlankName />}
      corner={<Cabinet />}
    />
  );
}
