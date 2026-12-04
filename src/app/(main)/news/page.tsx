import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'News & events' };

export default function NewsPage() {
  return <ComingSoon title="News & events" note="Adoption days, meetups and stories from the pack." />;
}
