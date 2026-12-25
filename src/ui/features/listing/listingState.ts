/** What the server says about a new listing. */
export type ListingResult =
  | Readonly<{ ok: true; id: string }>
  | Readonly<{
      ok: false;
      message: string;
      fieldErrors: Readonly<Record<string, string>>;
    }>;
