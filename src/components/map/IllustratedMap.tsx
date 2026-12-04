'use client';

import { useImperativeHandle, useState } from 'react';
import { userPlane } from '@/data/places';
import { PlacePin, YouAreHere } from './PlacePin';
import type { MapViewProps } from './types';
import styles from './IllustratedMap.module.css';

const MIN_ZOOM = 0.8;
const MAX_ZOOM = 1.6;
const STEP = 0.2;

/**
 * Hand-drawn 3D map plane from the prototype. Shown when no Mapbox token is set,
 * so the screen still works in development and previews.
 */
export function IllustratedMap({ places, selectedId, onSelect, ref }: MapViewProps) {
  const [zoom, setZoom] = useState(1);

  useImperativeHandle(ref, () => ({
    zoomIn: () => setZoom((z) => Math.min(MAX_ZOOM, z + STEP)),
    zoomOut: () => setZoom((z) => Math.max(MIN_ZOOM, z - STEP)),
    recenter: () => setZoom(1),
  }));

  return (
    <div className={styles.zoom} style={{ scale: zoom }}>
      <div className={styles.plane}>
        <svg viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true" className={styles.ground}>
          <rect width="1000" height="700" rx="40" fill="var(--map-land)" />
          <path
            d="M0 470 C180 420 260 520 420 470 C560 425 640 330 800 360 C900 380 960 330 1000 300 L1000 380 C940 420 880 440 800 430 C650 410 580 500 430 545 C270 590 170 500 0 545Z"
            fill="var(--map-water)"
          />
          <g fill="var(--map-park)">
            <path d="M80 80 C160 50 260 90 270 170 C280 240 200 280 130 260 C60 240 30 120 80 80Z" />
            <path d="M620 520 C700 500 820 520 840 590 C850 640 760 670 680 650 C610 630 570 540 620 520Z" />
            <path d="M700 90 C760 70 860 90 870 150 C880 200 800 220 740 200 C690 185 660 110 700 90Z" />
          </g>
          <g fill="var(--map-building)">
            <rect x="330" y="80" width="90" height="60" rx="10" />
            <rect x="440" y="80" width="120" height="60" rx="10" />
            <rect x="330" y="170" width="70" height="80" rx="10" />
            <rect x="420" y="170" width="140" height="80" rx="10" />
            <rect x="600" y="220" width="80" height="70" rx="10" />
            <rect x="160" y="320" width="120" height="70" rx="10" />
            <rect x="300" y="320" width="90" height="70" rx="10" />
            <rect x="880" y="470" width="90" height="80" rx="10" />
            <rect x="120" y="600" width="140" height="60" rx="10" />
          </g>
          <g stroke="var(--map-road)" strokeWidth="16" strokeLinecap="round" fill="none">
            <path d="M0 300 H1000" />
            <path d="M310 0 V700" />
            <path d="M580 0 C590 200 600 400 560 700" />
            <path d="M0 120 C300 140 700 40 1000 60" />
          </g>
          <path d="M0 300 H1000" stroke="var(--map-road-main)" strokeWidth="7" strokeLinecap="round" />
          <path
            d="M120 150 C200 220 300 260 420 280"
            stroke="var(--text-primary)"
            strokeWidth="2.5"
            strokeDasharray="2 9"
            strokeLinecap="round"
            fill="none"
            opacity=".35"
          />
          <text x="150" y="175" fontFamily="var(--font-display)" fontSize="22" fill="var(--map-label-park)">
            Elm Park
          </text>
          <text x="660" y="400" fontFamily="var(--font-display)" fontSize="22" fill="var(--map-label-water)">
            Willow River
          </text>
        </svg>

        <YouAreHere className={styles.you} style={{ left: `${userPlane.x}%`, top: `${userPlane.y}%` }} />

        {places.map((p) => (
          <PlacePin
            key={p.id}
            place={p}
            selected={p.id === selectedId}
            onSelect={onSelect}
            className={styles.standing}
            style={{ left: `${p.plane.x}%`, top: `${p.plane.y}%` }}
          />
        ))}
      </div>
    </div>
  );
}
