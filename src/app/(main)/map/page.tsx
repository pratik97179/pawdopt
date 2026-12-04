import type { Metadata } from 'next';
import { PlaceExplorer } from '@/components/map/PlaceExplorer';
import { places } from '@/data/places';

export const metadata: Metadata = { title: 'Map' };

export default function MapPage() {
  return <PlaceExplorer places={places} />;
}
