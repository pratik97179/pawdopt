/** A card's place on the page, in px from the page's top left corner. */
export type Box = Readonly<{ x: number; y: number; w: number; h: number }>;

const TURN_MS = 440;
const FRAMES = 48;

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Degrees turned at a moment from 0 to 1: quick, but slower edge-on so the card's thickness is seen. */
const angle = (t: number) =>
  180 *
  (t -
    (0.42 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI) -
    (0.58 * Math.sin(4 * Math.PI * t)) / (4 * Math.PI));

/** One moment of the turn: how far round, how high off the board, and where the card is. */
function poseAt(t: number, from: Box, to: Box) {
  const degrees = angle(t);
  const grown = smooth(t / 0.52);
  const between = (side: keyof Box) => from[side] + (to[side] - from[side]) * grown;
  return {
    degrees,
    grown,
    facing: Math.abs(Math.cos((degrees * Math.PI) / 180)),
    lift: Math.sin(Math.PI * t),
    x: between("x"),
    y: between("y"),
    w: between("w"),
    h: between("h"),
  };
}

type Pose = ReturnType<typeof poseAt>;

/**
 * Turns a card over from its spot on the board to where its back is read.
 * @param card the flyer; its moving pieces are marked `data-part`
 * @param from the card's spot
 * @param to where the open card rests
 * @param tilt degrees the card hangs at on its spot
 * @returns the running animations, which all share one length
 */
export function turnCard(card: HTMLElement, from: Box, to: Box, tilt: number): Animation[] {
  const poses = Array.from({ length: FRAMES + 1 }, (_, i) => poseAt(i / FRAMES, from, to));
  const play = (target: Element, frame: (pose: Pose) => Keyframe) =>
    target.animate(poses.map(frame), { duration: TURN_MS, fill: "both" });
  const part = (name: string) => card.querySelector(`[data-part="${name}"]`)!;

  // A card that keeps its size only turns, which costs no layout.
  const moves = (["x", "y", "w", "h"] as const).some((side) => Math.abs(to[side] - from[side]) > 0.5);
  const grows = to.w > from.w + 4;

  return [
    play(card, (pose) => ({
      rotate: `${tilt * (1 - pose.grown)}deg`,
      ...(moves && {
        left: `${pose.x}px`,
        top: `${pose.y}px`,
        width: `${pose.w}px`,
        height: `${pose.h}px`,
      }),
    })),
    play(part("slab"), ({ lift, degrees }) => ({
      transform: `translateZ(${70 * lift}px) rotateY(${degrees}deg)`,
    })),
    play(part("hung"), ({ lift, facing }) => ({
      transform: `translateY(${14 * lift}px) scaleX(${Math.max(facing, 0.06)})`,
      opacity: 1 - 0.75 * lift,
    })),
    play(part("lifted"), ({ lift, facing, grown }) => ({
      transform: `translateY(${34 * lift}px) scaleX(${Math.max(facing, 0.09)})`,
      opacity: 0.55 * lift + (grows ? 0.33 * grown * (1 - lift) : 0),
    })),
    play(part("front-shade"), ({ facing }) => ({ opacity: 0.67 * (1 - facing) })),
    play(part("back-shade"), ({ facing }) => ({ opacity: 0.49 * (1 - facing) })),
    // Pulled out before the card moves, pushed back in once it lies flat again.
    play(part("pin"), ({ lift }) => {
      const pulled = smooth(lift * 2.6);
      return {
        transform: `translate(${-10 * pulled}px, ${-26 * pulled}px) scale(${1 + 0.5 * pulled})`,
        opacity: 1 - smooth((lift - 0.12) * 4),
      };
    }),
  ];
}
