"use client";

import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { useLead } from "@/ui/pets/LeadPhoto/lead";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import held from "./HeldFrame.module.css";
import { PetScene, SceneWords } from "./PetScene";
import styles from "./PetStage.module.css";
import { StageSign } from "./StageSign";

const THINGS = ["letter", "kids", null, "bag"] as const;

/**
 * The pet's page while the pet loads. The board, hills and frame already stand; only what depends on
 * the pet shimmers. The photo the viewer opened is already in the frame.
 */
export function PetStageSkeleton() {
  const lead = useLead();
  return (
    <PetScene label="Loading pet" sign={<StageSign href={null}>{null}</StageSign>}>
      <SceneWords>
        <Placeholder width="calc(var(--name-size) * 3)" height="calc(var(--name-size) * 0.9)" />
        <div className={styles.kind}>
          <Placeholder width="9em" height="1.1em" />
        </div>
      </SceneWords>
      <div className={styles.pet}>
        <div className={held.held}>
          <div className={held.frame}>
            <div className={held.photo}>
              {lead ? (
                <LeadPhoto petId={lead.petId} spot={lead.spot}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the exact file already on screen, so it paints at once */}
                  <img src={lead.src} alt="" />
                </LeadPhoto>
              ) : (
                <Placeholder height="100%" />
              )}
            </div>
          </div>
        </div>
      </div>
      <ul className={styles.things}>
        {THINGS.map((drawing, i) => (
          <li key={i} className={styles.thing}>
            {drawing ? (
              // eslint-disable-next-line @next/next/no-img-element -- a fixed drawing
              <img src={`/felt/${drawing}.webp`} alt="" />
            ) : (
              <span className={styles.blank}>
                <Placeholder width="60%" height="80%" round="circle" />
              </span>
            )}
            <Placeholder width="75%" height="1.1em" />
          </li>
        ))}
      </ul>
    </PetScene>
  );
}
