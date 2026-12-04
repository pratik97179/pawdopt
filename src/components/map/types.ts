import type { Ref } from 'react';
import type { Place } from '@/data/places';

/** Controls the explorer's zoom / recenter buttons call on whichever map is shown. */
export type MapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  recenter: () => void;
};

export type MapViewProps = {
  places: Place[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  ref: Ref<MapHandle>;
};
