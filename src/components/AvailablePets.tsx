'use client';

import { useState } from 'react';
import { filterPets, type Pet, type PetFilter } from '@/data/pets';
import { PetCard } from './PetCard';
import styles from './AvailablePets.module.css';

const FILTERS: { id: PetFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'dogs', label: 'Dogs' },
  { id: 'cats', label: 'Cats' },
  { id: 'seniors', label: 'Seniors' },
];

/** "Available near you": filter chips over a responsive grid of pet cards. */
export function AvailablePets({ pets }: { pets: Pet[] }) {
  const [filter, setFilter] = useState<PetFilter>('all');
  const shown = filterPets(pets, filter);

  return (
    <section aria-labelledby="available" className={styles.section}>
      <div className={styles.head}>
        <h2 id="available" className={styles.heading}>
          Available near you
        </h2>
        <div role="group" aria-label="Filter by type" className={styles.chips}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              className={styles.chip}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.grid} aria-live="polite">
        {shown.map((pet) => (
          <PetCard key={pet.id} pet={pet} initiallySaved={pet.id === 'biscuit'} />
        ))}
      </div>
    </section>
  );
}
