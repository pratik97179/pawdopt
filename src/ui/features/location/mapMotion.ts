import { presets, type Preset } from "@/ui/system/foundations/motion/presets";

const FOLDED = "rotate(-3deg) scale(0.5, 0.34)";

/** Opens the map out, as a sheet that was folded small. */
export const unfold: Preset = (_, calm) =>
  calm
    ? null
    : {
        keyframes: [{ transform: FOLDED }, { transform: "none" }],
        tempo: { spring: "liquid" },
        channels: ["transform"],
      };

/** Folds the map small again; pair it with a fade. */
export const foldUp: Preset = (_, calm) =>
  calm
    ? null
    : {
        keyframes: [{ transform: "none" }, { transform: FOLDED }],
        tempo: { spring: "snappy" },
        channels: ["transform"],
        fill: "forwards",
      };

export const { fadeIn, fadeOut } = presets;
