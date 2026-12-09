export type CriteriaResult =
  | { ok: true; count: number; locality: string; radiusKm: number }
  | { ok: false; message: string };
