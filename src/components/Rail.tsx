'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';
import { Logo } from './Logo';
import styles from './Rail.module.css';

const ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: '/home', label: 'Home', icon: 'home' },
  { href: '/search', label: 'Search', icon: 'search' },
  { href: '/map', label: 'Map', icon: 'map' },
  { href: '/news', label: 'News', icon: 'news' },
  { href: '/notifications', label: 'Alerts', icon: 'bell' },
  { href: '/buddy', label: 'Buddy', icon: 'bone' },
  { href: '/settings', label: 'Settings', icon: 'sliders' },
];

/** Floating rail: vertical pill beside content; icon bar on top below bp-compact. */
export function Rail() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={styles.rail}>
      <Link href="/home" aria-label="Pawdopt home" className={styles.logo}>
        <Logo size="var(--size-logo-rail)" />
      </Link>
      {ITEMS.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.item} ${current ? styles.current : ''}`}
            aria-current={current ? 'page' : undefined}
          >
            <Icon name={item.icon} />
            <span className={styles.label}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
