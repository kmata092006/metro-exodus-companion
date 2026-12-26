/**
 * Centralized coordinate conversion between raw Fandom wiki pixel space
 * (bottom-left origin: [x, y]) and Leaflet L.CRS.Simple ([lat, lng] = [y, x]).
 */
export function wikiToLeaflet(x: number, y: number): [number, number] {
  return [y, x];
}

export function leafletToWiki(lat: number, lng: number): { x: number; y: number } {
  return { x: lng, y: lat };
}

export function getMapBounds(bounds: [number, number]): [[number, number], [number, number]] {
  const [width, height] = bounds;
  return [
    [0, 0],
    [height, width],
  ];
}
