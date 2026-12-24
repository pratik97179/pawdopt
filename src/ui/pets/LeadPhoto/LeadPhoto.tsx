"use client";

import type { ReactNode } from "react";
import { SharedTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { useLead, type LeadSpot } from "./lead";

/** The name a pet's photo travels under between pages. */
export const leadName = (petId: string) => `pet-photo-${petId}`;

/**
 * A pet photo that grows into its page's cover once opened with `setLead`,
 * and is grown back into on return.
 * @param petId the pet
 * @param spot where on the page this photo is
 * @param children the image
 */
export function LeadPhoto({
  petId,
  spot,
  children,
}: Readonly<{ petId: string; spot: LeadSpot; children: ReactNode }>) {
  const lead = useLead();
  const leads = lead?.petId === petId && lead.spot === spot;
  return (
    <SharedTransition name={leads ? leadName(petId) : undefined}>
      {children}
    </SharedTransition>
  );
}
