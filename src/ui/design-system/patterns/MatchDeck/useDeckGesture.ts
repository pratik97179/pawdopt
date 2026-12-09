import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

const DRAG_START_PX = 6;
const DISMISS_FRACTION = 0.3;
const FLING_PX_PER_MS = 0.6;
const TILT_PER_PX = 0.04;

type Drag = {
  pointerId: number;
  startX: number;
  lastX: number;
  lastT: number;
  velocity: number;
  active: boolean;
};

/**
 * Turns pointer drags on the top card into a left-swipe dismissal.
 * The card follows the pointer 1:1 and springs back when released under the
 * threshold. A swipe past 30% of its width or a fast left fling dismisses it.
 * @param cardRef the top card element
 * @param onDismiss called when a swipe or fling counts as "not for me"
 * @returns pointer handlers for the card and whether the last gesture was a drag
 */
export function useDeckGesture(
  cardRef: RefObject<HTMLElement | null>,
  onDismiss: () => void,
) {
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);

  const reset = () => {
    const card = cardRef.current;
    if (!card) return;
    card.removeAttribute("data-dragging");
    card.style.transform = "";
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    dragged.current = false;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
      active: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const current = drag.current;
    const card = cardRef.current;
    if (!current || !card || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    if (!current.active) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      current.active = true;
      dragged.current = true;
      card.setPointerCapture(event.pointerId);
      card.setAttribute("data-dragging", "");
    }
    const dt = event.timeStamp - current.lastT;
    if (dt > 0) current.velocity = (event.clientX - current.lastX) / dt;
    current.lastX = event.clientX;
    current.lastT = event.timeStamp;
    card.style.transform = `translateX(${dx}px) rotate(${dx * TILT_PER_PX}deg)`;
  };

  const finish = (event: ReactPointerEvent<HTMLElement>) => {
    const current = drag.current;
    const card = cardRef.current;
    drag.current = null;
    if (!current || !card || !current.active) return;
    const dx = event.clientX - current.startX;
    const far = dx < -card.offsetWidth * DISMISS_FRACTION;
    const fast = current.velocity < -FLING_PX_PER_MS && dx < 0;
    if (event.type === "pointerup" && (far || fast)) {
      card.removeAttribute("data-dragging");
      card.style.transform = "";
      onDismiss();
      return;
    }
    reset();
  };

  const onClickCapture = (event: React.MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: finish,
    onPointerCancel: finish,
    onClickCapture,
  };
}
