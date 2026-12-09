"use client";

import { useState } from "react";
import type { Locality } from "@/application/ports/LocalityRepository";
import { RADIUS_OPTIONS_KM } from "@/domain/matching/criteria";
import { Icon } from "@/ui/design-system/icons/Icon";
import { Sheet } from "@/ui/design-system/patterns/Sheet";
import { SegmentedControl } from "@/ui/design-system/primitives/SegmentedControl";
import styles from "./AreaPicker.module.css";
import { LocalityList } from "./LocalityList";

const SEGMENTS = RADIUS_OPTIONS_KM.map((km) => ({
  value: String(km),
  label: `${km} km`,
}));

/**
 * "near <area>" chip that opens a sheet to pick the area and search radius.
 * @param localities every locality, sorted by name
 * @param localityId locality distances are measured from
 * @param radiusKm current search radius
 * @param onChange called with the locality or radius the adopter changed
 */
export function AreaPicker({
  localities,
  localityId,
  radiusKm,
  onChange,
}: Readonly<{
  localities: readonly Locality[];
  localityId: string;
  radiusKm: number;
  onChange: (patch: { localityId?: string; radiusKm?: number }) => void;
}>) {
  const [open, setOpen] = useState(false);
  const name = localities.find((l) => l.id === localityId)?.name ?? "";

  return (
    <>
      <p className={styles.near}>
        near{" "}
        <button
          type="button"
          className={styles.chip}
          aria-haspopup="dialog"
          aria-label={`Area: ${name}`}
          onClick={() => setOpen(true)}
        >
          {name}
          <Icon name="chevron-down" size={16} />
        </button>
      </p>
      <Sheet
        open={open}
        title="Choose your area"
        onClose={() => setOpen(false)}
      >
        {open ? (
          <>
            <SegmentedControl
              label="Search radius"
              segments={SEGMENTS}
              value={String(radiusKm)}
              onChange={(km) => onChange({ radiusKm: Number(km) })}
            />
            <LocalityList
              localities={localities}
              selectedId={localityId}
              onSelect={(locality) => {
                onChange({ localityId: locality.id });
                setOpen(false);
              }}
            />
          </>
        ) : null}
      </Sheet>
    </>
  );
}
