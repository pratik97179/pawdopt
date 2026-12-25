import type { Map as MapboxMap } from "mapbox-gl";

/** Warms Mapbox's light style toward the cream canvas and hides its own POI labels. */
export function warm(map: MapboxMap) {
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
