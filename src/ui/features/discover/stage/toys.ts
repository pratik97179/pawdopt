"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/** Where each toy stands on its shelf, in units from the cabinet corner's left and top. */
export const TOYS = [
  { id: "fish", name: "Fish", x: 20, y: 144 },
  { id: "yarn", name: "Yarn", x: 98, y: 144 },
  { id: "ball", name: "Ball", x: 18, y: 226 },
  { id: "bone", name: "Bone", x: 95, y: 226 },
  { id: "auto", name: "Toy auto", x: 172, y: 226 },
] as const;

export type ToyId = (typeof TOYS)[number]["id"];
/** Units a toy lies away from its shelf. */
export type Spot = Readonly<{ x: number; y: number }>;
type Spots = Readonly<Partial<Record<ToyId, Spot>>>;

export const TOY_SIZE = 62;
/** How many times larger a toy is off its shelf. */
export const OUT_SCALE = 1.7;
/** Units a toy off its shelf reaches past the place it takes on one, on every side. */
const GROWTH = (TOY_SIZE * (OUT_SCALE - 1)) / 2;
export const CORNER_WIDTH = 304;
const STORAGE = "pd_toys";
/** Space kept around a toy, in units. */
const GAP = 8;
const SEARCH_STEP = 8;
const SEARCH_REACH = 120;
const SEARCH_TURNS = 24;

/** Toys as they were left, ignoring anything that is not a place. */
function load(): Spots {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(
      TOYS.flatMap(({ id }) => {
        const spot = (saved as Record<string, Partial<Spot> | undefined>)[id];
        return Number.isFinite(spot?.x) && Number.isFinite(spot?.y)
          ? [[id, { x: spot!.x, y: spot!.y }]]
          : [];
      }),
    );
  } catch {
    return {};
  }
}

/**
 * Where the toys are. One can lie anywhere it covers nothing that can be read or pressed: it
 * slides clear when it is close, and goes back to its shelf when there is no room.
 * @param corner the cabinet's corner, inside an element marked `data-stage`
 * @returns where each toy that is out lies, `put` to lay one down and `tidy` to put all back
 */
export function useToys(corner: RefObject<HTMLElement | null>) {
  const [spots, setSpots] = useState<Spots>({});
  const left = useRef<Spots>({});

  /** The closest clear spot to the one asked for, or null. */
  const clear = useCallback(
    (id: ToyId, asked: Spot): Spot | null => {
      const box = corner.current!.getBoundingClientRect();
      const stage = corner.current!.closest("[data-stage]")!;
      const page = stage.getBoundingClientRect();
      const unit = box.width / CORNER_WIDTH;
      const taken = [...stage.querySelectorAll("[data-clear]")].map((el) => el.getBoundingClientRect());
      const shelf = TOYS.find((toy) => toy.id === id)!;
      const free = ({ x, y }: Spot) => {
        const l = box.left + (shelf.x + x - GROWTH - GAP) * unit;
        const t = box.top + (shelf.y + y - GROWTH - GAP) * unit;
        const r = l + (TOY_SIZE + 2 * (GROWTH + GAP)) * unit;
        const b = t + (TOY_SIZE + 2 * (GROWTH + GAP)) * unit;
        return (
          l >= page.left && t >= page.top && r <= page.right && b <= page.bottom &&
          !taken.some((q) => r > q.left && l < q.right && b > q.top && t < q.bottom)
        );
      };
      if (free(asked)) return asked;
      for (let reach = SEARCH_STEP; reach <= SEARCH_REACH; reach += SEARCH_STEP) {
        for (let i = 0; i < SEARCH_TURNS; i++) {
          const turn = (i / SEARCH_TURNS) * 2 * Math.PI;
          const near = {
            x: asked.x + reach * Math.cos(turn),
            y: asked.y + reach * Math.sin(turn),
          };
          if (free(near)) return near;
        }
      }
      return null;
    },
    [corner],
  );

  const save = (next: Spots) => {
    left.current = next;
    setSpots(next);
    localStorage.setItem(STORAGE, JSON.stringify(next));
  };

  const put = (id: ToyId, asked: Spot | null) => {
    const next: Partial<Record<ToyId, Spot>> = { ...left.current };
    const spot = asked && clear(id, asked);
    if (spot) next[id] = spot;
    else delete next[id];
    save(next);
  };

  // What was clear in one window may not be in another, so toys settle again as it changes.
  useEffect(() => {
    left.current = load();
    const settle = () => {
      if (!corner.current?.offsetWidth) return;
      setSpots(
        Object.fromEntries(
          TOYS.flatMap(({ id }) => {
            const spot = left.current[id];
            const now = spot && clear(id, spot);
            return now ? [[id, now]] : [];
          }),
        ),
      );
    };
    settle();
    addEventListener("resize", settle);
    return () => removeEventListener("resize", settle);
  }, [corner, clear]);

  return { spots, put, tidy: () => save({}) };
}
