"use client";

import Image from "next/image";
import { useId } from "react";
import type { Species } from "@/domain/pet/Pet";
import ask from "./ask.module.css";
import styles from "./SpeciesChoice.module.css";

const FACES = [
  { value: "dog", label: "Dog", src: "/seed/1543466835-00a7907e9de1-800.webp" },
  { value: "cat", label: "Cat", src: "/seed/1514888286974-6c03e2ca1dba-800.webp" },
] as const;

/** Dog or cat, by photo. The one not chosen shrinks and loses its colour. */
export function SpeciesChoice({
  value,
  onValueChange,
  error,
}: Readonly<{
  value: Species | "";
  onValueChange: (species: Species) => void;
  error?: string;
}>) {
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-labelledby={id}
      aria-describedby={error ? `${id}-error` : undefined}
      data-invalid={error ? true : undefined}
      className={styles.choice}
    >
      <span id={id} className={ask.question}>
        Dog or cat?
      </span>
      <div className={styles.faces} data-picked={value || undefined}>
        {FACES.map((face) => (
          <label key={face.value} className={styles.face}>
            <input
              type="radio"
              name={id}
              checked={face.value === value}
              onChange={() => onValueChange(face.value)}
            />
            <Image src={face.src} alt="" width={176} height={176} />
            <span>{face.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className={ask.error}>
          {error}
        </p>
      )}
    </div>
  );
}
