import { presets, type Preset } from "@/ui/system/foundations/motion/presets";

const UP = "translateY(-112%) rotate(7deg)";

/** Lets the badge down on its cord, where it swings to rest. */
export const letDown: Preset = (el, calm) =>
  calm
    ? presets.fadeIn()
    : {
        keyframes: [{ transform: UP }, { transform: "none" }],
        tempo: { spring: "elastic" },
        channels: ["transform"],
      };

/** Knocks a tag to one side, from where it swings to rest. */
export const swing: Preset = (_, calm) =>
  calm
    ? null
    : {
        keyframes: [{ transform: "rotate(-18deg)" }, { transform: "none" }],
        tempo: { spring: "elastic" },
        channels: ["transform"],
      };

/** Pulls the badge back up out of sight. */
export const pullUp: Preset = (el, calm) =>
  calm
    ? presets.fadeOut()
    : {
        keyframes: [{ transform: "none" }, { transform: UP }],
        tempo: { spring: "snappy" },
        channels: ["transform"],
        fill: "forwards",
      };
