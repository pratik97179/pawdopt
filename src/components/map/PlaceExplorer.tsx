'use client';

import { useRef, useState } from 'react';
import { KIND_LABEL, type Place, type PlaceKind } from '@/data/places';
import { Icon } from '../Icon';
import { IllustratedMap } from './IllustratedMap';
import { MapboxMap } from './MapboxMap';
import type { MapHandle } from './types';
import styles from './PlaceExplorer.module.css';

type KindFilter = 'all' | PlaceKind;

const FILTERS: { id: KindFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'shelter', label: 'Shelters' },
  { id: 'vet', label: 'Vets' },
  { id: 'park', label: 'Parks' },
  { id: 'store', label: 'Cafés & stores' },
];

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

function directionsUrl(p: Place) {
  const [lng, lat] = p.lngLat;
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/** Map screen body: type filters + place list beside a map with pins, controls and a detail card. */
export function PlaceExplorer({ places }: { places: Place[] }) {
  const [kind, setKind] = useState<KindFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(places[0]?.id ?? null);
  const mapRef = useRef<MapHandle>(null);

  const visible = places.filter((p) => kind === 'all' || p.kind === kind);
  const selected = visible.find((p) => p.id === selectedId);
  const mapProps = { places: visible, selectedId, onSelect: setSelectedId, ref: mapRef };

  return (
    <div className={styles.layout}>
      <aside aria-label="Places" className={styles.side}>
        <div>
          <h1 className={styles.title}>Around you</h1>
          <p className={styles.sub}>Riverside, within 5 km</p>
        </div>

        <div role="group" aria-label="Place types" className={styles.filters}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={kind === f.id}
              className={styles.filter}
              onClick={() => setKind(f.id)}
            >
              <span
                className={styles.dot}
                style={{ background: f.id === 'all' ? 'var(--text-primary)' : `var(--pin-${f.id})` }}
              />
              {f.label}
            </button>
          ))}
        </div>

        <ul className={styles.list}>
          {visible.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === selectedId}
                className={styles.place}
                onClick={() => setSelectedId(p.id)}
              >
                <span className={styles.badge} style={{ background: `var(--pin-${p.kind})` }}>
                  <Icon name={p.kind} size="var(--size-icon-md)" />
                </span>
                <span className={styles.placeText}>
                  <span className={styles.placeName}>{p.name}</span>
                  <span className={styles.placeMeta}>
                    {KIND_LABEL[p.kind]} · {p.distanceKm.toFixed(1)} km
                  </span>
                </span>
                <span className={p.closingSoon ? styles.hoursWarn : styles.hoursOk}>{p.hours}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section aria-label="Map" className={styles.map}>
        {MAPBOX_TOKEN ? <MapboxMap {...mapProps} accessToken={MAPBOX_TOKEN} /> : <IllustratedMap {...mapProps} />}

        <div className={styles.controls}>
          <button type="button" aria-label="Zoom in" className={styles.control} onClick={() => mapRef.current?.zoomIn()}>
            +
          </button>
          <button type="button" aria-label="Zoom out" className={styles.control} onClick={() => mapRef.current?.zoomOut()}>
            −
          </button>
          <button
            type="button"
            aria-label="Recenter on me"
            className={styles.control}
            onClick={() => mapRef.current?.recenter()}
          >
            <Icon name="locate" size="var(--size-icon-sm)" />
          </button>
        </div>

        {selected && (
          <div className={styles.card}>
            <span className={styles.cardBadge} style={{ background: `var(--pin-${selected.kind})` }}>
              <Icon name={selected.kind} size="var(--size-icon-lg)" />
            </span>
            <div className={styles.cardText}>
              <h2 className="heading-panel">{selected.name}</h2>
              <p className={styles.cardMeta}>
                {KIND_LABEL[selected.kind]} · {selected.distanceKm.toFixed(1)} km · {selected.hours}
              </p>
              <p className={styles.cardBlurb}>{selected.blurb}</p>
            </div>
            <a href={directionsUrl(selected)} target="_blank" rel="noopener noreferrer" className={styles.directions}>
              Directions
            </a>
          </div>
        )}

        {!MAPBOX_TOKEN && <p className={styles.note}>Illustrated preview · set NEXT_PUBLIC_MAPBOX_TOKEN for live map</p>}
      </section>
    </div>
  );
}
