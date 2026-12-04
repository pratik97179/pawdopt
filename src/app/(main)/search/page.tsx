import type { Metadata } from 'next';
import { PetSearch } from '@/components/search/PetSearch';
import { pets } from '@/data/pets';

export const metadata: Metadata = { title: 'Search' };

export default function SearchPage() {
  return <PetSearch pets={pets} />;
}
