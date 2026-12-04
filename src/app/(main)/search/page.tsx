import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'Search' };

export default function SearchPage() {
  return <ComingSoon title="Search" note="Search by breed, name or shelter is coming next." />;
}
