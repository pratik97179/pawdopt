import type { CSSProperties } from "react";
import styles from "./FeltName.module.css";

/** Letters that fit across at full size; longer names are cut smaller. */
const ROOM = 6.8;

/** Fuzz, puffed edges and a shadow, so live text looks cut from the same felt as the drawings. */
function Felt() {
  return (
    <svg className={styles.filter} aria-hidden="true">
      <filter id="felt" x="-6%" y="-10%" width="112%" height="126%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="5" result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="2.4" result="cut" />
        <feTurbulence type="fractalNoise" baseFrequency=".42 .5" numOctaves="4" seed="2" result="wool" />
        <feDiffuseLighting in="wool" surfaceScale="1.5" diffuseConstant="1.17" lightingColor="#fff" result="fuzz">
          <feDistantLight azimuth="235" elevation="60" />
        </feDiffuseLighting>
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="height" />
        <feDiffuseLighting in="height" surfaceScale="4" diffuseConstant="1.17" lightingColor="#fff" result="puff">
          <feDistantLight azimuth="235" elevation="60" />
        </feDiffuseLighting>
        <feComposite in="cut" in2="fuzz" operator="arithmetic" k1="1" />
        <feComposite in2="puff" operator="arithmetic" k1=".62" k2=".38" />
        <feComposite in2="cut" operator="in" result="felt" />
        <feDropShadow in="felt" dx=".8" dy="2.4" stdDeviation="1.7" floodColor="#3a2412" floodOpacity=".42" />
      </filter>
    </svg>
  );
}

/** The pet's name in red felt, as large as its length allows. */
export function FeltName({ name }: Readonly<{ name: string }>) {
  const fit = Math.min(1, ROOM / name.length);
  return (
    <>
      <Felt />
      <h1 className={styles.name} style={{ "--fit": fit.toFixed(3) } as CSSProperties}>
        {name}
      </h1>
    </>
  );
}
