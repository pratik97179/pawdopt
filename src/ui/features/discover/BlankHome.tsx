import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { BlankChoice } from "@/ui/system/compositions/SentenceChoice/BlankChoice";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { LOOKS } from "./criteriaLooks";
import sentence from "./CriteriaSentence.module.css";
import scene from "./HomeScene.module.css";

const doodle = (spot: keyof typeof DEFAULT_ANSWERS) => LOOKS[DEFAULT_ANSWERS[spot]].sticker;

/** The home's sentence with its three answers still to come. */
export function BlankSentence() {
  return (
    <p className={sentence.sentence} inert>
      I live in <BlankChoice sticker={doodle("home")} tint="sage" width="4rem" />
      <br />
      with <BlankChoice sticker={doodle("household")} tint="peach" width="6rem" />
      <br />
      and I’m out <BlankChoice sticker={doodle("away")} tint="sky" width="5.5rem" />
    </p>
  );
}

const LINES = [
  { spot: "home", lead: "", width: "4.5rem", height: "1.7rem" },
  { spot: "household", lead: "with", width: "5.5rem", height: "1.1rem" },
  { spot: "away", lead: "out", width: "5rem", height: "1.1rem" },
] as const;

/** The phone's scene of stickers with its three answers still to come. */
export function BlankScene() {
  return (
    <div className={scene.scene} inert>
      {LINES.map(({ spot }) => (
        <span key={spot} className={scene.doodle} data-spot={spot}>
          <Sticker name={doodle(spot)} sizes="10rem" />
        </span>
      ))}
      {LINES.map(({ spot, lead, width, height }) => (
        <p key={spot} className={scene.line}>
          {lead}
          <span className={scene.word}>
            <Placeholder width={width} height={height} />
          </span>
        </p>
      ))}
    </div>
  );
}
