import type { Metadata } from "next";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { BrowseResults } from "@/ui/features/browse/BrowseResults";
import { FilterRail } from "@/ui/features/browse/FilterRail";
import { FilterSheet } from "@/ui/features/browse/FilterSheet";
import { loadMorePets } from "./actions";
import { loadBrowse } from "./loadBrowse";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Browse pets" };

type Props = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

/** Browse every available pet; filters and sort live in the URL query. */
export default async function PetsPage({ searchParams }: Props) {
  const params = await searchParams;
  const result = await loadBrowse(params);

  return (
    <PageGrid layout="4/8">
      <FilterRail />
      <section aria-labelledby="browse-title" className={styles.main}>
        <h1 id="browse-title" className="type-title-1">
          Every pet looking for a home
        </h1>
        {result.ok ? (
          <>
            <FilterSheet total={result.page.total} />
            <BrowseResults
              key={JSON.stringify(params)}
              page={result.page}
              params={params}
              loadMore={loadMorePets}
            />
          </>
        ) : (
          <p className="type-body" role="alert">
            {result.message}
          </p>
        )}
      </section>
    </PageGrid>
  );
}
