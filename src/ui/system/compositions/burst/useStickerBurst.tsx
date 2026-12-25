"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { useAnchor, type Placement } from "../../foundations/behaviours/useAnchor";
import { useRovingFocus } from "../../foundations/behaviours/useRovingFocus";
import burst from "./Burst.module.css";
import { BurstLayer } from "./BurstLayer";
import { StickerOptions, type StickerChoice } from "./StickerOptions";
import { useBurst } from "./useBurst";

const UNDER_TRIGGER: Placement = { side: "below", align: "start", gap: 0.75, edge: 1 };
const UNDER_SCENE: Placement = { side: "below", align: "center", gap: 0.75, edge: 1 };

/**
 * One answer picked from sticker cards that burst out of its trigger over a
 * blurred page. The cards are a listbox: arrows move, Enter or Space pins one
 * and closes.
 * @param trigger the button the cards burst from
 * @param scene what the trigger is part of, for the cards to open under instead
 * @param label what the answer is, for assistive tech
 * @param choices the answers
 * @param value the current answer
 * @param onPick the newly chosen answer
 * @returns whether it is open, mounted or leaving, `toggle` for the trigger,
 *   and `render`, which draws the layer with stand-ins that stay sharp above
 *   the halo
 */
export function useStickerBurst<V extends string>({
  trigger,
  scene,
  label,
  choices,
  value,
  onPick,
}: Readonly<{
  trigger: RefObject<HTMLButtonElement | null>;
  scene?: RefObject<HTMLElement | null>;
  label: string;
  choices: readonly StickerChoice<V>[];
  value: V;
  onPick: (value: V) => void;
}>) {
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const {
    open,
    mounted,
    leaving,
    show,
    close,
    closePinned,
    burst: scatter,
    layer,
  } = useBurst({ trigger, panel, options: list });
  useAnchor(scene ?? trigger, panel, scene ? UNDER_SCENE : UNDER_TRIGGER, mounted);
  useRovingFocus(list, open);

  useLayoutEffect(() => {
    if (open) scatter(trigger.current!.getBoundingClientRect());
  }, [open]);

  const render = (standIns: ReactNode) =>
    mounted ? (
      <BurstLayer layer={layer}>
        {standIns}
        <div ref={panel} className={burst.panel}>
          <StickerOptions
            ref={list}
            label={label}
            choices={choices}
            isPicked={(choice) => choice === value}
            onPick={(next) => {
              onPick(next);
              closePinned();
            }}
          />
        </div>
      </BurstLayer>
    ) : null;

  return { open, mounted, leaving, toggle: open ? close : show, render };
}
