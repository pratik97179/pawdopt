"use client";

import { useId, useState } from "react";
import styles from "./Choice.module.css";
import { useRovingGroup } from "./useRovingGroup";

export type Tile = Readonly<{
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}>;

type Props = Readonly<{
  label: string;
  tiles: readonly Tile[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  error?: string;
  size?: "md" | "lg";
}>;

/** Radiogroup of large tiles with label and sublabel; `size="lg"` stacks taller tiles. Arrow keys move the selection. */
export function RadioTiles({
  label,
  tiles,
  value,
  defaultValue,
  onChange,
  error,
  size = "md",
}: Props) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? "");
  const current = value ?? own;
  const index = Math.max(
    0,
    tiles.findIndex((t) => t.value === current),
  );
  const pick = (i: number) => {
    const tile = tiles[i];
    if (!tile || tile.disabled) return;
    setOwn(tile.value);
    onChange?.(tile.value);
  };
  const group = useRovingGroup(
    tiles.length,
    index,
    pick,
    (i) => tiles[i]?.disabled === true,
  );

  return (
    <div className={styles.group}>
      <span id={`${id}-label`} className={styles.groupLabel}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error ? true : undefined}
        className={styles.tiles}
        data-size={size}
        onKeyDown={group.onKeyDown}
      >
        {tiles.map((tile, i) => (
          <button
            key={tile.value}
            ref={(el) => {
              group.refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={tile.value === current}
            disabled={tile.disabled}
            tabIndex={group.tabIndexFor(i)}
            className={styles.tile}
            onClick={() => pick(i)}
          >
            <span className={styles.tileLabel}>{tile.label}</span>
            {tile.sublabel && (
              <span className={styles.tileSub}>{tile.sublabel}</span>
            )}
          </button>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
