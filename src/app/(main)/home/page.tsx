import type { Metadata } from 'next';
import Link from 'next/link';
import { AvailablePets } from '@/components/AvailablePets';
import { HeroBanner } from '@/components/HeroBanner';
import { Icon } from '@/components/Icon';
import { pets } from '@/data/pets';
import styles from './home.module.css';

export const metadata: Metadata = { title: 'Home' };

export default function HomePage() {
  return (
    <>
      <header className={styles.header}>
        <div>
          <p className={styles.greeting}>Good morning, Mira</p>
          <h1 className={styles.title}>Who&apos;s coming home?</h1>
        </div>
        <Link href="/search" className={styles.search}>
          <Icon name="search" size="var(--size-icon-sm)" />
          Search breed, name, shelter
        </Link>
      </header>

      <HeroBanner
        eyebrow="Adoption Day · Sat, Dec 12"
        title="Meet 40+ pups at Riverside Park"
        body="Free entry, warm cocoa, and a lot of wagging."
        cta={{ href: '/news', label: 'See the event' }}
      />

      <AvailablePets pets={pets} />
    </>
  );
}
