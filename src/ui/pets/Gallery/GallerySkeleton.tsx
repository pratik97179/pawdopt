"use client";

import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { useLead } from "@/ui/pets/LeadPhoto/lead";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import styles from "./Gallery.module.css";

/** Gallery stand-in while a pet loads. The photo the viewer opened is already in the cover's place. */
export function GallerySkeleton() {
  const lead = useLead();
  return (
    <div className={styles.gallery}>
      <ul className={styles.grid} data-count={3}>
        <li>
          {lead ? (
            <LeadPhoto petId={lead.petId} spot={lead.spot}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the exact file already on screen, so it paints at once */}
              <img src={lead.src} alt="" className={styles.lead} />
            </LeadPhoto>
          ) : (
            <Placeholder height="100%" />
          )}
        </li>
        <li>
          <Placeholder height="100%" />
        </li>
        <li>
          <Placeholder height="100%" />
        </li>
      </ul>
    </div>
  );
}
