'use client';

import 'mapbox-gl/dist/mapbox-gl.css';
import type { Map as MapboxGL, Marker, StyleSpecification } from 'mapbox-gl';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { userLngLat } from '@/data/places';
import { PlacePin, YouAreHere } from './PlacePin';
import type { MapViewProps } from './types';
import styles from './MapboxMap.module.css';

const ZOOM = 13.5;
const PITCH = 46;
const BEARING = -8;

/** Reads a colour token at runtime so the map style stays in step with tokens.json. */
function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}

/** Calm Pawdopt basemap on Mapbox Streets vector tiles, coloured from the map-* tokens. No text labels. */
function pawdoptStyle(): StyleSpecification {
  const main = ['motorway', 'trunk', 'primary'];
  return {
    version: 8,
    sources: { streets: { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': token('map-land') } },
      {
        id: 'park',
        type: 'fill',
        source: 'streets',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['park', 'grass', 'pitch', 'wood']]],
        paint: { 'fill-color': token('map-park') },
      },
      { id: 'water', type: 'fill', source: 'streets', 'source-layer': 'water', paint: { 'fill-color': token('map-water') } },
      {
        id: 'building',
        type: 'fill',
        source: 'streets',
        'source-layer': 'building',
        minzoom: 14,
        paint: { 'fill-color': token('map-building') },
      },
      {
        id: 'road',
        type: 'line',
        source: 'streets',
        'source-layer': 'road',
        filter: ['!', ['in', ['get', 'class'], ['literal', main]]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': token('map-road'),
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 1, 18, 14],
        },
      },
      {
        id: 'road-main',
        type: 'line',
        source: 'streets',
        'source-layer': 'road',
        filter: ['in', ['get', 'class'], ['literal', main]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': token('map-road-main'),
          'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, 2, 18, 22],
        },
      },
    ],
  };
}

type Slot = { id: string; el: HTMLElement };

/** Live Mapbox GL map with the custom pins rendered into marker elements. */
export function MapboxMap({ places, selectedId, onSelect, ref, accessToken }: MapViewProps & { accessToken: string }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapboxGL | null>(null);
  const markers = useRef<Marker[]>([]);
  const [lib, setLib] = useState<typeof import('mapbox-gl') | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [youEl, setYouEl] = useState<HTMLElement | null>(null);

  // Create the map once; mapbox-gl touches `window`, so it is imported on the client only.
  useEffect(() => {
    let cancelled = false;
    let instance: MapboxGL | null = null;
    import('mapbox-gl').then((mod) => {
      if (cancelled || !container.current) return;
      const mapboxgl = mod.default;
      mapboxgl.accessToken = accessToken;
      instance = new mapboxgl.Map({
        container: container.current,
        style: pawdoptStyle(),
        center: userLngLat,
        zoom: ZOOM,
        pitch: PITCH,
        bearing: BEARING,
      });
      map.current = instance;

      const el = document.createElement('div');
      new mapboxgl.Marker({ element: el }).setLngLat(userLngLat).addTo(instance);
      setYouEl(el);
      setLib(mod);
    });
    return () => {
      cancelled = true;
      instance?.remove();
      map.current = null;
    };
  }, [accessToken]);

  // One marker per visible place; React renders the pin into each marker's element.
  const ids = places.map((p) => p.id).join();
  useEffect(() => {
    if (!lib || !map.current) return;
    const next = places.map((p) => {
      const el = document.createElement('div');
      markers.current.push(new lib.default.Marker({ element: el, anchor: 'bottom' }).setLngLat(p.lngLat).addTo(map.current!));
      return { id: p.id, el };
    });
    setSlots(next);
    return () => {
      markers.current.forEach((m) => m.remove());
      markers.current = [];
    };
    // `ids` captures the visible set; `places` identity changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, ids]);

  useEffect(() => {
    const p = places.find((x) => x.id === selectedId);
    if (p) map.current?.easeTo({ center: p.lngLat, duration: 600 });
    // Only follow a new selection, not filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => map.current?.zoomIn(),
    zoomOut: () => map.current?.zoomOut(),
    recenter: () => map.current?.easeTo({ center: userLngLat, zoom: ZOOM, pitch: PITCH, bearing: BEARING }),
  }));

  return (
    <>
      <div ref={container} className={styles.map} />
      {youEl && createPortal(<YouAreHere />, youEl)}
      {slots.map((s) => {
        const place = places.find((p) => p.id === s.id);
        return place ? createPortal(<PlacePin place={place} selected={place.id === selectedId} onSelect={onSelect} />, s.el, s.id) : null;
      })}
    </>
  );
}
