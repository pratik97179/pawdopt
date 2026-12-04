import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'Notifications' };

export default function NotificationsPage() {
  return <ComingSoon title="Notifications" note="Application updates, new matches and event reminders." />;
}
