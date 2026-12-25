import type { ReactNode } from "react";
import styles from "./MeetToys.module.css";

export type MeetToy = "yarn" | "mouse" | "ball" | "bone";

type Art = Readonly<{
  /** Size of the drawing, in units. */
  width: number;
  height: number;
  /** Clear part of the toy the words are centred in: left, top, width and height, in units. */
  room: readonly [number, number, number, number];
  drawing: ReactNode;
}>;

/** The toys a Meet button can be. */
export const MEET_TOYS: Readonly<Record<MeetToy, Art>> = {
  yarn: {
    width: 124,
    height: 112,
    room: [17, 18, 82, 78],
    drawing: (
      <>
        <path d="M92 96C108 112 130 102 124 88C120 78 132 74 138 80" />
        <path className={styles.yarn} d="M58 4C90 2 112 26 112 56C113 88 90 109 59 109C27 110 4 86 4 57C3 27 27 6 58 4Z" />
        <path className={styles.strands} d="M14 30C44 34 80 60 98 94M26 17C58 22 94 48 108 74M44 8C70 12 98 30 110 50M6 48C36 50 66 74 80 104M6 68C28 70 48 84 58 108M74 6C52 14 30 30 18 50M92 16C74 22 56 34 42 48M34 104C44 96 54 90 66 84M94 88C100 80 106 70 109 62" />
        <path className={styles.shine} d="M24 32c4-6 9-10 15-13" />
      </>
    ),
  },
  mouse: {
    width: 188,
    height: 92,
    room: [58, 28, 96, 56],
    drawing: (
      <>
        <path d="M160 78C184 88 196 70 184 56C177 46 186 34 196 40" />
        <path className={styles.rubber} d="M88 20C84 4 106 -2 112 12C115 20 108 28 100 28" />
        <path className={styles.rubber} d="M5 70C14 54 34 40 54 33C74 14 100 8 122 10C152 13 170 40 168 66C167 82 158 88 144 88L32 88C14 88 0 80 5 70Z" />
        <path className={styles.rubber} d="M50 36C38 22 46 4 64 4C82 4 90 22 80 35C72 44 58 45 50 36Z" />
        <path className={styles.ear} d="M57 31C50 23 55 12 65 12C75 12 79 23 73 30C68 35 61 35 57 31Z" />
        <path className={styles.eye} strokeWidth="2.5" d="M34 57c3.5 0 4 7 0 7s-3.5-7 0-7z" />
        <path className={styles.nose} strokeWidth="3" d="M1 71c0-7 11-8 12-1 0 7-11 8-12 1z" />
        <path strokeWidth="3" d="M17 79c4 3 8 3 11 0M22 70l-3-8" />
        <path className={styles.shine} d="M112 19c8-1 16 1 22 5" />
      </>
    ),
  },
  ball: {
    width: 112,
    height: 112,
    room: [16, 18, 80, 78],
    drawing: (
      <>
        <path className={styles.felt} d="M56 4C88 3 109 26 109 56C109 88 87 109 56 109C25 109 3 87 3 56C3 26 25 4 56 4Z" />
        <path className={styles.seam} strokeWidth="5.5" d="M20 21C32 37 80 37 92 21M20 91C32 77 80 77 92 91" />
        <path className={styles.glow} d="M13 44c1-4 2-7 4-10" />
      </>
    ),
  },
  bone: {
    width: 196,
    height: 72,
    room: [25, 12, 146, 50],
    drawing: (
      <>
        <path className={styles.rubber} d="M38 15C40 -3 13 -6 12 13C-5 15 -5 32 9 36C-5 40 -5 58 12 59C14 78 41 76 38 58C76 60 118 60 158 57C155 76 182 78 184 59C201 57 201 40 187 36C201 32 201 15 184 13C183 -6 156 -3 158 15C118 13 76 13 38 15Z" />
        <path className={styles.shine} d="M50 21c9-1 17-1 26-1.5M15 20c1-3 3-5 6-5" />
      </>
    ),
  },
};
