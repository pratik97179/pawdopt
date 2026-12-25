import type { Map as MapboxMap } from "mapbox-gl";

/** Land, street and label colours: white streets on cream paper, or streets inked on the board.
    The board's land is white, which leaves the weave as it is when multiplied over it. */
const SURFACES = {
  paper: { land: "--color-canvas", street: "#ffffff", label: null },
  board: { land: "--color-card", street: "#e2d7c5", label: "#6f665c" },
} as const;

/**
 * Warms Mapbox's light style toward the app's paper and hides its own POI labels.
 * @param map the map, once its style has loaded
 * @param surface what the map is drawn on
 */
export function warm(map: MapboxMap, surface: keyof typeof SURFACES = "paper") {
  const { land, street, label } = SURFACES[surface];
  const ground = getComputedStyle(document.documentElement)
    .getPropertyValue(land)
    .trim();
  for (const layer of map.getStyle()?.layers ?? []) {
    const { id, type } = layer;
    if (type === "symbol" && /poi|transit|airport/.test(id)) {
      map.setLayoutProperty(id, "visibility", "none");
    } else if (type === "symbol" && label) {
      map.setPaintProperty(id, "text-color", label);
    } else if (type === "background" && ground) {
      map.setPaintProperty(id, "background-color", ground);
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
      map.setPaintProperty(id, "line-color", street);
    }
  }
}
