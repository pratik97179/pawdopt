import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'Buddy' };

export default function BuddyPage() {
  return <ComingSoon title="Buddy" note="Raise your own virtual pup." />;
}
