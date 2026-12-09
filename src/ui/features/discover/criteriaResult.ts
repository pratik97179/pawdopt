export type CriteriaResult =
  | {
      ok: true;
      count: number;
      locality: string;
      localityId: string;
      radiusKm: number;
    }
  | { ok: false; message: string };
