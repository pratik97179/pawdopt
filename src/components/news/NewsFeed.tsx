'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Article, FeaturedEvent, PetEvent } from '@/data/news';
import { Doodles } from '../Doodles';
import { Icon } from '../Icon';
import { PetPortrait } from '../PetPortrait';
import styles from './NewsFeed.module.css';

type View = 'all' | 'events' | 'news';

const VIEWS: { id: View; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'events', label: 'Events' },
  { id: 'news', label: 'News' },
];

type Props = {
  featured: FeaturedEvent;
  events: PetEvent[];
  articles: Article[];
  initialRsvps: string[];
};

/** News & events screen body: view switch, featured event, RSVP list, blog cards. */
export function NewsFeed({ featured, events, articles, initialRsvps }: Props) {
  const [view, setView] = useState<View>('all');
  const [going, setGoing] = useState(() => new Set(initialRsvps));
  const toggle = (id: string) =>
    setGoing((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const featuredGoing = going.has(featured.id);

  return (
    <>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>News &amp; events</h1>
          <p className={styles.sub}>What&apos;s happening in the pack this month</p>
        </div>
        <div role="group" aria-label="Show" className={styles.views}>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              className={styles.view}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </header>

      {view !== 'news' && (
        <section aria-labelledby="events" className={styles.events}>
          <h2 id="events" className="visually-hidden">
            Events
          </h2>

          <article className={styles.featured}>
            <Doodles />
            <div className={styles.featuredText}>
              <span className={styles.eyebrow}>Featured · {featured.when}</span>
              <h3 className={styles.featuredTitle}>{featured.title}</h3>
              <p className={styles.featuredBody}>{featured.body}</p>
            </div>
            <div className={styles.featuredActions}>
              <button
                type="button"
                aria-pressed={featuredGoing}
                className={styles.going}
                onClick={() => toggle(featured.id)}
              >
                {featuredGoing ? 'You’re going' : 'I’m going'}
              </button>
              <Link href="/map" className={styles.mapLink}>
                See on map
              </Link>
            </div>
            <div className={styles.stage} aria-hidden="true">
              <div className={styles.floor} />
              <PetPortrait
                species="dog"
                look={{ coat: 'illo-fur-ginger', ear: 'illo-fur-ginger-dark' }}
                size="10rem"
                className={styles.pet}
              />
            </div>
          </article>

          <ul className={styles.eventList}>
            {events.map((e) => {
              const isGoing = going.has(e.id);
              return (
                <li key={e.id} className={styles.event}>
                  <div className={styles.date} style={{ background: `var(--${e.tint})` }}>
                    <span className="caption-eyebrow">{e.month.toUpperCase()}</span>
                    <span className={styles.day}>{e.day}</span>
                  </div>
                  <div className={styles.eventText}>
                    <h3 className="heading-item">{e.title}</h3>
                    <p className={styles.meta}>
                      {e.where} · {e.time}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={isGoing}
                    aria-label={`RSVP to ${e.title}`}
                    className={styles.rsvp}
                    onClick={() => toggle(e.id)}
                  >
                    {isGoing ? 'Going ✓' : 'RSVP'}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {view !== 'events' && (
        <section aria-labelledby="blog" className={styles.blog}>
          <h2 id="blog" className="heading-section">
            Fresh from the blog
          </h2>
          <div className={styles.grid}>
            {articles.map((a) => (
              <article key={a.id} className={styles.article}>
                <div className={styles.cover} style={{ background: `var(--${a.tint})` }}>
                  <Icon name={a.icon} size="4.5rem" className={styles.coverIcon} />
                </div>
                <span className={styles.tag}>
                  {a.tag.toUpperCase()} · {a.readMinutes} min
                </span>
                <h3 className={styles.articleTitle}>{a.title}</h3>
                <p className={styles.dek}>{a.dek}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
