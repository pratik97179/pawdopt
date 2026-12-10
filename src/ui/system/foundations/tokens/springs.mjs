const SAMPLES = 40;
const REST = 0.001;
const STEP = 0.001;
const LIMIT = 5;

/**
 * Position of a unit spring released from 0 towards 1.
 * Perceptual duration sets stiffness; bounce sets damping (0 is critical).
 * @param {number} duration seconds for one undamped period
 * @param {number} bounce 0 to under 1
 * @returns {(t: number) => number} position at time t in seconds
 */
function springCurve(duration, bounce) {
  const omega = (2 * Math.PI) / duration;
  const zeta = 1 - bounce;
  if (zeta >= 1) return (t) => 1 - Math.exp(-omega * t) * (1 + omega * t);
  const damped = omega * Math.sqrt(1 - zeta * zeta);
  return (t) =>
    1 -
    Math.exp(-zeta * omega * t) *
      (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t));
}

/**
 * Time after which the spring stays within REST of its target.
 * @param {(t: number) => number} curve
 * @returns {number} seconds
 */
function settleTime(curve) {
  let last = 0;
  for (let t = 0; t <= LIMIT; t += STEP) {
    if (Math.abs(1 - curve(t)) > REST) last = t;
  }
  return last + STEP;
}

/**
 * Compiles a spring token into a CSS `linear()` easing and its duration.
 * @param {{ duration: number, bounce: number }} spring
 * @returns {{ easing: string, ms: number }}
 */
export function compileSpring({ duration, bounce }) {
  const curve = springCurve(duration, bounce);
  const settle = settleTime(curve);
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) =>
    i === SAMPLES ? 1 : Number(curve((settle * i) / SAMPLES).toFixed(3)),
  );
  return {
    easing: `linear(${points.join(", ")})`,
    ms: Math.round(settle * 1000),
  };
}
