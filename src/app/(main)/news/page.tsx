import type { Metadata } from 'next';
import { NewsFeed } from '@/components/news/NewsFeed';
import { articles, events, featuredEvent, initialRsvps } from '@/data/news';

export const metadata: Metadata = { title: 'News & events' };

export default function NewsPage() {
  return <NewsFeed featured={featuredEvent} events={events} articles={articles} initialRsvps={initialRsvps} />;
}
