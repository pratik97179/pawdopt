import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'Map' };

export default function MapPage() {
  return <ComingSoon title="Map" note="Nearby shelters, vets, parks and pet cafés on a Mapbox map." />;
}
