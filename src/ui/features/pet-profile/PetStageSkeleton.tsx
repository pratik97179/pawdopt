"use client";

import Link from "next/link";
import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { useLead, useLeadSpecies } from "@/ui/pets/LeadPhoto/lead";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import held from "./HeldFrame.module.css";
import { PetScene, SceneTop, SceneWords } from "./PetScene";
import styles from "./PetStage.module.css";
import actions from "./StageActions.module.css";
import { BackArrow, SharePlane } from "./StageIcons";
import { StageSign } from "./StageSign";

/**
 * The pet's page while the pet loads. The board, hills and frame already stand; only what depends on
 * the pet shimmers. The photo the viewer opened is already in the frame.
 */
export function PetStageSkeleton() {
  const lead = useLead();
  const things = [
    { drawing: "letter", label: "story" },
    { drawing: "kids", label: "Home life" },
    { drawing: useLeadSpecies() === "cat" ? "yarn" : "ball", label: "Daily care" },
    { drawing: "bag", label: "Health" },
  ];
  return (
    <PetScene label="Loading pet" sign={<StageSign href={null}>{null}</StageSign>}>
      <SceneTop>
        <Link href="/pets" className={actions.action}>
          <BackArrow />
          <span className="cutout">All pets</span>
        </Link>
        <span className={actions.action} inert>
          <SharePlane />
          <span className="cutout">Share</span>
        </span>
      </SceneTop>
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
        {things.map(({ drawing, label }) => (
          <li key={label} className={styles.thing}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed drawing */}
            <img src={`/walk/${drawing}.webp`} alt="" />
            <span className="cutout">
              {label === "story" && <Placeholder width="1.8em" height="0.8em" />} {label}
            </span>
          </li>
        ))}
      </ul>
    </PetScene>
  );
}
