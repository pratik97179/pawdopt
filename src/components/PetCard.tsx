'use client';

import { useState } from 'react';
import type { Pet } from '@/data/pets';
import { Icon } from './Icon';
import { PetPortrait } from './PetPortrait';
import styles from './PetCard.module.css';

export function PetCard({ pet, initiallySaved = false }: { pet: Pet; initiallySaved?: boolean }) {
  const [saved, setSaved] = useState(initiallySaved);
  return (
    <article className={styles.card}>
      <div className={styles.portrait} style={{ background: `var(--${pet.look.tint})` }}>
        <div className={styles.floor} aria-hidden="true" />
        <span className={styles.badge}>{pet.badge}</span>
        <button
          type="button"
          className={styles.save}
          aria-label={`Save ${pet.name}`}
          aria-pressed={saved}
          onClick={() => setSaved((s) => !s)}
        >
          <Icon name="heart" size="var(--size-icon-sm)" filled={saved} />
        </button>
        <PetPortrait species={pet.species} look={pet.look} className={styles.face} />
      </div>
      <div className={styles.meta}>
        <div className={styles.titleRow}>
          <h3 className="heading-card">{pet.name}</h3>
          <span className={styles.distance}>{pet.distanceKm.toFixed(1)} km</span>
        </div>
        <p className={styles.breed}>
          {pet.breed} · {pet.age}
        </p>
        <p className={styles.shelter}>{pet.shelter}</p>
      </div>
    </article>
  );
}
