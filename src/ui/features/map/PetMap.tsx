"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { GeoJSONSource, Map as MapboxMap } from "mapbox-gl";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import { haversineKm, type GeoPoint } from "@/domain/geo/haversine";
import {
  CITY,
  DEFAULT_RADIUS_KM,
  filterRadiusKm,
  type Place,
  type SearchLocation,
} from "@/domain/matching/criteria";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { LocationPicker } from "@/ui/features/location/LocationPicker";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { MapPin } from "./MapPin";
import { PlaceCard } from "./PlaceCard";
import { Stamps } from "./Stamps";
import {
  CATEGORIES,
  findLivePlaces,
  petAreaPlace,
  type Category,
  type MapPlace,
} from "./places";
import styles from "./PetMap.module.css";

type Mapbox = typeof import("mapbox-gl").default;
type Saved = Promise<{ ok: true } | { ok: false; message: string }>;
type Patch = Readonly<{ place?: Place | undefined; radiusKm?: number }>;

/** How long the camera takes to frame a new set of pins. */
const CAMERA_MS = 900;
const MAX_ZOOM = 13.5;
const OPEN_ZOOM = 13;
const RING_STEPS = 64;
const KM_PER_DEGREE = 111.32;

/** The radius as a ring of points around the origin, for the map's reach layer. */
function ring(origin: GeoPoint, km: number) {
  const lngKm = KM_PER_DEGREE * Math.cos((origin.lat * Math.PI) / 180);
  const points = Array.from({ length: RING_STEPS + 1 }, (_, i) => {
    const turn = (i / RING_STEPS) * 2 * Math.PI;
    return [
      origin.lng + (km / lngKm) * Math.cos(turn),
      origin.lat + (km / KM_PER_DEGREE) * Math.sin(turn),
    ];
  });
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "Polygon" as const, coordinates: [points] },
  };
}

/** Warms Mapbox's light style toward the cream canvas and hides its own POI labels. */
function warm(map: MapboxMap) {
  const canvas = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-canvas")
    .trim();
  for (const layer of map.getStyle()?.layers ?? []) {
    const { id, type } = layer;
    if (type === "symbol" && /poi|transit|airport/.test(id)) {
      map.setLayoutProperty(id, "visibility", "none");
    } else if (type === "background" && canvas) {
      map.setPaintProperty(id, "background-color", canvas);
    } else if (type === "fill" && /water/.test(id)) {
      map.setPaintProperty(id, "fill-color", "#d6e3e2");
    } else if (type === "fill" && /park|landuse|national/.test(id)) {
      map.setPaintProperty(id, "fill-color", "#e6e8d6");
    } else if (type === "fill" && /building/.test(id)) {
      map.setPaintProperty(id, "fill-color", "#ebe3d8");
    } else if (
      type === "line" &&
      /road|street|motorway|trunk|primary|secondary/.test(id) &&
      !/case|shield/.test(id)
    ) {
      map.setPaintProperty(id, "line-color", "#ffffff");
    }
  }
}

/** A pin's face: a neighbourhood shows one of its pets, anything else its category. */
function PinFace({ place }: Readonly<{ place: MapPlace }>) {
  const { pets } = place;
  if (!pets) {
    const { icon } = CATEGORIES.find(({ id }) => id === place.category)!;
    return (
      <span className={styles.dot}>
        <Icon name={icon} size={18} />
      </span>
    );
  }
  const photo = pets.photos[0];
  return (
    <>
      <span
        className={styles.print}
        style={
          photo
            ? { backgroundImage: `url(${photoVariantPath(photo.pathBase, 320)})` }
            : undefined
        }
      >
        {photo ? null : <Icon name="paw" size={22} />}
      </span>
      <span className={styles.count}>{pets.petCount}</span>
    </>
  );
}

/**
 * The full-screen map of waiting pets, vets and pet stores around the viewer's
 * shared location. The location pill changes it for every page; the stamps
 * pick which kind of place is pinned. Pins appear once the camera has framed
 * them, each popping up on its own spot, nearest first.
 * @param location the viewer's saved location
 * @param areas the neighbourhoods with pets waiting
 * @param save server action that saves the location for every page
 */
export function PetMap({
  location,
  areas,
  save,
}: Readonly<{
  location: SearchLocation;
  areas: readonly PetArea[];
  save: (location: SearchLocation) => Saved;
}>) {
  const [place, setPlace] = useState<Place | null>(location.place ?? null);
  const [radiusKm, setRadiusKm] = useState(
    location.radiusKm ?? DEFAULT_RADIUS_KM,
  );
  const [category, setCategory] = useState<Category>("pets");
  const [live, setLive] = useState<
    Readonly<{ near: string; places: readonly MapPlace[] }> | null
  >(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [mapbox, setMapbox] = useState<
    Readonly<{ lib: Mapbox; map: MapboxMap }> | null
  >(null);
  const [settled, setSettled] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const stamps = useRef<HTMLDivElement>(null);
  const framed = useRef(false);

  const origin = place ?? CITY;
  const { lat, lng } = origin;
  const near = `${lat},${lng}`;
  const reach = filterRadiusKm(radiusKm);
  const ready = live?.near === near;
  const start = useRef(origin);

  useEffect(() => {
    let map: MapboxMap | undefined;
    let cancelled = false;
    void import("mapbox-gl").then(({ default: lib }) => {
      if (cancelled || !box.current) return;
      lib.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
      const center = start.current;
      const made = new lib.Map({
        container: box.current,
        style: "mapbox://styles/mapbox/light-v11",
        center: [center.lng, center.lat],
        zoom: 12,
        attributionControl: false,
      });
      map = made;
      made.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
      made.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
      made.on("style.load", () => warm(made));
      made.on("load", () => setMapbox({ lib, map: made }));
      made.on("click", ({ originalEvent }) => {
        const target = originalEvent.target as Element | null;
        if (!target?.closest(".mapboxgl-marker")) setOpenId(null);
      });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    const at = `${lat},${lng}`;
    findLivePlaces({ lat, lng }, abort.signal).then(
      (places) => setLive({ near: at, places }),
      () => undefined,
    );
    return () => abort.abort();
  }, [lat, lng]);

  const places = useMemo(
    () =>
      [...areas.map(petAreaPlace), ...(ready ? live.places : [])].map(
        (one) => ({ place: one, km: haversineKm({ lat, lng }, one) }),
      ),
    [areas, live, ready, lat, lng],
  );
  const inside = places.filter(({ km }) => km <= reach);
  const counts = ready
    ? (Object.fromEntries(
        CATEGORIES.map(({ id }) => [
          id,
          inside
            .filter(({ place: one }) => one.category === id)
            .reduce((sum, { place: one }) => sum + (one.pets?.petCount ?? 1), 0),
        ]),
      ) as Record<Category, number>)
    : null;
  const pinned = inside
    .filter(({ place: one }) => one.category === category)
    .sort((a, b) => a.km - b.km);
  const frame = `${near}|${pinned.map(({ place: one }) => one.id).join()}`;
  const opened = places.find(({ place: one }) => one.id === openId);

  useEffect(() => {
    if (!mapbox || !ready) return;
    const { lib, map } = mapbox;
    setOpenId(null);
    const bounds = new lib.LngLatBounds([lng, lat], [lng, lat]);
    for (const { place: one } of pinned) bounds.extend([one.lng, one.lat]);
    const settle = () => setSettled(frame);
    map.once("moveend", settle);
    const small = innerWidth < 760;
    map.fitBounds(bounds, {
      padding: {
        top: small ? 96 : 110,
        bottom: (stamps.current?.offsetHeight ?? 0) + (small ? 40 : 56),
        left: small ? 40 : 60,
        right: small ? 40 : 60,
      },
      maxZoom: MAX_ZOOM,
      duration: framed.current ? CAMERA_MS : 0,
    });
    framed.current = true;
    // Already framed: the camera has nowhere to go, so no moveend will come.
    if (!map.isMoving()) settle();
    return () => {
      map.off("moveend", settle);
    };
    // frame stands for pinned and the origin: refit only when either changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapbox, ready, frame]);

  useEffect(() => {
    if (!mapbox) return;
    const { map } = mapbox;
    const data = ring({ lat, lng }, reach);
    const source = map.getSource<GeoJSONSource>("reach");
    if (source) {
      source.setData(data);
      return;
    }
    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-accent")
      .trim();
    map.addSource("reach", { type: "geojson", data });
    map.addLayer({
      id: "reach-fill",
      type: "fill",
      source: "reach",
      paint: { "fill-color": accent, "fill-opacity": 0.05 },
    });
    map.addLayer({
      id: "reach-line",
      type: "line",
      source: "reach",
      paint: {
        "line-color": accent,
        "line-opacity": 0.45,
        "line-width": 1.5,
        "line-dasharray": [2, 2],
      },
    });
  }, [mapbox, lat, lng, reach]);

  const change = (patch: Patch) => {
    const next: SearchLocation = {
      place: "place" in patch ? patch.place : (place ?? undefined),
      radiusKm: patch.radiusKm ?? radiusKm,
    };
    setPlace(next.place ?? null);
    setRadiusKm(next.radiusKm ?? DEFAULT_RADIUS_KM);
    void save(next).then((result) => {
      if (!result.ok) toast(result.message);
    });
  };

  const openPlace = (one: MapPlace) => {
    setOpenId(one.id);
    mapbox?.map.easeTo({
      center: [one.lng, one.lat],
      zoom: Math.max(mapbox.map.getZoom(), OPEN_ZOOM),
      duration: 700,
      offset: innerWidth < 760 ? [0, -120] : [180, 0],
    });
  };

  return (
    <div className={styles.page} data-fill>
      <div
        ref={box}
        className={styles.map}
        data-loading={mapbox ? undefined : true}
        aria-label="Map of pet places near you" />
      <div className={styles.locate}>
        <LocationPicker place={place} radiusKm={radiusKm} onChange={change} />
      </div>
      {mapbox ? (
        <MapPin mapbox={mapbox.lib} map={mapbox.map} at={{ lat, lng }}>
          <span className={styles.you} title="You" />
        </MapPin>
      ) : null}
      {mapbox && settled === frame
        ? pinned.map(({ place: one }, i) => (
            <MapPin
              key={one.id}
              mapbox={mapbox.lib}
              map={mapbox.map}
              at={one}
              anchor={one.pets ? "bottom" : "center"}
            >
              <button
                type="button"
                aria-label={one.name}
                className={one.pets ? styles.photoPin : styles.pin}
                data-category={one.category}
                data-open={one.id === openId || undefined}
                style={{ "--i": i } as CSSProperties}
                onClick={() => openPlace(one)}
              >
                <PinFace place={one} />
              </button>
            </MapPin>
          ))
        : null}
      {opened ? (
        <PlaceCard
          key={opened.place.id}
          place={opened.place}
          km={opened.km}
          from={place?.name ?? CITY.name}
          onClose={() => setOpenId(null)}
        />
      ) : null}
      <div ref={stamps} className={styles.dock}>
        <Stamps value={category} counts={counts} onValueChange={setCategory} />
      </div>
    </div>
  );
}
