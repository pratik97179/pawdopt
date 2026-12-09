import type { Metadata } from "next";
import { browsePets } from "@/composition/discovery";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { BrowseResults } from "@/ui/features/browse/BrowseResults";
import { FilterRail } from "@/ui/features/browse/FilterRail";
import { FilterSheet } from "@/ui/features/browse/FilterSheet";
import { toTile } from "@/ui/features/browse/petTile";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Browse pets" };

type Props = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

/** Browse every available pet; filters live in the URL query. */
export default async function PetsPage({ searchParams }: Props) {
  const page = await browsePets(await searchParams);

  return (
    <PageGrid layout="4/8">
      <FilterRail />
      <section aria-labelledby="browse-title" className={styles.main}>
        <h1 id="browse-title" className="type-title-1">
          Every pet looking for a home
        </h1>
        {page.ok ? (
          <>
            <FilterSheet total={page.value.total} />
            <BrowseResults
              pets={page.value.items.map(toTile)}
              total={page.value.total}
              hasMore={page.value.hasMore}
            />
          </>
        ) : (
          <p className="type-body" role="alert">
            {page.error.message}
          </p>
        )}
      </section>
    </PageGrid>
  );
}
