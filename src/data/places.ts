// Mock places from the prototype's sample content. Replaced by a backend later.

export type PlaceKind = 'shelter' | 'vet' | 'park' | 'store';

export type Place = {
  id: string;
  name: string;
  kind: PlaceKind;
  distanceKm: number;
  hours: string;
  /** Shown in the warning tone (e.g. "Closes 7 pm") instead of the success tone. */
  closingSoon: boolean;
  blurb: string;
  /** [longitude, latitude] for the Mapbox map. */
  lngLat: [number, number];
  /** Position on the illustrated fallback map, in % of its width/height. */
  plane: { x: number; y: number };
};

/** Where the user is (mock). Both maps center here. */
export const userLngLat: [number, number] = [-122.6765, 45.5231];
export const userPlane = { x: 44, y: 46 };

export const KIND_LABEL: Record<PlaceKind, string> = {
  shelter: 'Shelter',
  vet: 'Vet',
  park: 'Park',
  store: 'Café & store',
};

export const places: Place[] = [
  { id: 'riverside', name: 'Riverside Paws Rescue', kind: 'shelter', distanceKm: 1.2, hours: 'Open', closingSoon: false, blurb: '14 dogs and 9 cats ready to meet you. Walk-ins welcome until 6 pm.', lngLat: [-122.6858, 45.5298], plane: { x: 38, y: 34 } },
  { id: 'maple', name: 'Maple Street Shelter', kind: 'shelter', distanceKm: 2.0, hours: 'Open', closingSoon: false, blurb: 'Cat-friendly lounge and a small-animal room.', lngLat: [-122.6552, 45.5362], plane: { x: 70, y: 22 } },
  { id: 'kind', name: 'Kind Hands Vet Clinic', kind: 'vet', distanceKm: 0.8, hours: 'Open', closingSoon: false, blurb: 'Same-day appointments and first-visit checkups for new adopters.', lngLat: [-122.6712, 45.5172], plane: { x: 52, y: 58 } },
  { id: 'night', name: 'Moonlight Animal ER', kind: 'vet', distanceKm: 3.6, hours: '24 h', closingSoon: false, blurb: 'Emergency care, all night.', lngLat: [-122.6408, 45.5065], plane: { x: 86, y: 70 } },
  { id: 'elm', name: 'Elm Park Dog Run', kind: 'park', distanceKm: 1.5, hours: 'Open', closingSoon: false, blurb: 'Fenced off-leash area with a water fountain.', lngLat: [-122.6955, 45.5345], plane: { x: 17, y: 22 } },
  { id: 'willow', name: 'Willow Meadow', kind: 'park', distanceKm: 2.9, hours: 'Open', closingSoon: false, blurb: 'Quiet trails by the river. Leash required.', lngLat: [-122.6551, 45.5021], plane: { x: 72, y: 82 } },
  { id: 'bark', name: 'Bark & Brew Café', kind: 'store', distanceKm: 0.6, hours: 'Open', closingSoon: false, blurb: 'Pup cups, patio seating, treat jar at the counter.', lngLat: [-122.6826, 45.5205], plane: { x: 30, y: 52 } },
  { id: 'tails', name: 'Happy Tails Supply', kind: 'store', distanceKm: 1.1, hours: 'Closes 7 pm', closingSoon: true, blurb: 'Food, beds and a self-wash station.', lngLat: [-122.6648, 45.5268], plane: { x: 60, y: 38 } },
];
