'use client';

import { useState } from 'react';
import { anyCriteria, searchPets, type Pet, type SearchCriteria } from '@/data/pets';
import { Icon } from '../Icon';
import { PetPortrait } from '../PetPortrait';
import { Switch } from '../Switch';
import styles from './PetSearch.module.css';

const POPULAR = ['beagle', 'calm', 'Maple Street', 'puppy'];

const SPECIES: { id: SearchCriteria['species']; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'dog', label: 'Dog' },
  { id: 'cat', label: 'Cat' },
];

const SIZES: { id: SearchCriteria['size']; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

const LIFESTYLE: { id: 'goodWithKids' | 'goodWithCats' | 'quiet'; label: string }[] = [
  { id: 'goodWithKids', label: 'Good with kids' },
  { id: 'goodWithCats', label: 'Good with cats' },
  { id: 'quiet', label: 'Calm & quiet' },
];

const SIZE_LABEL = { small: 'Small', medium: 'Medium', large: 'Large' } as const;

/** Search screen body: query + popular terms, filter panel, live result list. */
export function PetSearch({ pets }: { pets: Pet[] }) {
  const [c, setC] = useState<SearchCriteria>(anyCriteria);
  const set = (patch: Partial<SearchCriteria>) => setC((prev) => ({ ...prev, ...patch }));
  const results = searchPets(pets, c);

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Find a friend</h1>
        <label className={styles.searchBox}>
          <Icon name="search" size="var(--size-icon-md)" />
          <span className="visually-hidden">Search pets</span>
          <input
            type="search"
            value={c.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Try “beagle”, “calm”, or “Maple Street”"
            className={styles.input}
          />
        </label>
        <div className={styles.popular}>
          <span className={styles.popularLabel}>Popular:</span>
          {POPULAR.map((term) => (
            <button key={term} type="button" className={styles.popularChip} onClick={() => set({ query: term })}>
              {term}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.body}>
        <aside aria-label="Filters" className={styles.filters}>
          <div className={styles.filtersHead}>
            <h2 className="heading-panel">Filters</h2>
            <button type="button" className={styles.reset} onClick={() => setC(anyCriteria)}>
              Reset
            </button>
          </div>

          <Segmented legend="Species" options={SPECIES} value={c.species} onPick={(species) => set({ species })} />
          <Segmented legend="Size" options={SIZES} value={c.size} onPick={(size) => set({ size })} />

          <fieldset className={styles.group}>
            <legend className={styles.legend}>Lifestyle</legend>
            {LIFESTYLE.map((t) => (
              <Switch key={t.id} label={t.label} checked={c[t.id]} onChange={(on) => set({ [t.id]: on })} />
            ))}
          </fieldset>
        </aside>

        <section aria-live="polite" aria-label="Results" className={styles.results}>
          <p className={styles.count}>
            {results.length} {results.length === 1 ? 'friend' : 'friends'} found
          </p>
          {results.map((p) => (
            <article key={p.id} className={styles.row}>
              <div className={styles.thumb} style={{ background: `var(--${p.look.tint})` }}>
                <PetPortrait species={p.species} look={p.look} size="4.375rem" />
              </div>
              <div className={styles.rowText}>
                <div className={styles.rowTitle}>
                  <h3 className="heading-card">{p.name}</h3>
                  <span className={styles.muted}>
                    {p.breed} · {p.age} · {SIZE_LABEL[p.size]}
                  </span>
                </div>
                <p className={styles.where}>
                  {p.shelter} · {p.distanceKm.toFixed(1)} km
                </p>
                <p className={styles.muted}>{p.note}</p>
              </div>
            </article>
          ))}
          {results.length === 0 && (
            <div className={styles.empty}>
              <p className="heading-panel">No paws match yet</p>
              <p>Loosen a filter or try a broader word.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Segmented<T extends string>({
  legend,
  options,
  value,
  onPick,
}: {
  legend: string;
  options: { id: T; label: string }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.segment}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            className={styles.segmentItem}
            onClick={() => onPick(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
