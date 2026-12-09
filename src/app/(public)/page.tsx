import { auth } from "@/composition/auth";
import { getMatches } from "@/composition/discovery";
import { MatchCount } from "@/ui/design-system/patterns/MatchCount";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { Greeting } from "@/ui/features/discover/Greeting";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";

/** Discover: greeting and how many pets fit the default home description. */
export default async function Home() {
  const [session, matches] = await Promise.all([
    auth(),
    getMatches({ criteria: DEFAULT_ANSWERS, limit: 1 }),
  ]);

  return (
    <PageGrid as="section">
      <Greeting name={session?.user?.name ?? null} />
      {matches.ok ? (
        <MatchCount
          count={matches.value.total}
          locality={matches.value.locality.name}
          radiusKm={matches.value.radiusKm}
        />
      ) : (
        <p className="type-body" role="alert">
          {matches.error.message}
        </p>
      )}
    </PageGrid>
  );
}
