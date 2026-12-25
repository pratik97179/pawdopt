import type { Metadata } from "next";
import Link from "next/link";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { BrowseResults } from "@/ui/features/browse/BrowseResults";
import { ListStrip } from "@/ui/features/browse/ListStrip";
import { NearbyShelf } from "@/ui/features/browse/NearbyShelf";
import { SpeciesPicker } from "@/ui/features/browse/SpeciesPicker";
import { ToTop } from "@/ui/features/browse/ToTop";
import { FilterParamsProvider } from "@/ui/features/browse/useFilterParams";
import { DoodleWord, press } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { loadMorePets } from "../actions";
import {
  loadBrowse,
  loadFilterPreviews,
  type BrowseParams,
} from "../loadBrowse";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Browse pets" };

const SHELF_SIZE = 8;
const SHELF_MIN_TOTAL = 6;

type Props = Readonly<{ searchParams: Promise<BrowseParams> }>;

/**
 * Browse every available pet; filters and sort live in the URL query.
 * The closest pets that fit get a shelf above the full list, unless the list is
 * already sorted by distance or too short to need one.
 */
export default async function PetsPage({ searchParams }: Props) {
  const params = await searchParams;
  const nearest = { ...params, sort: "nearest", cursor: undefined };
  const [result, nearby, previews] = await Promise.all([
    loadBrowse(params),
    params.sort === "nearest" ? null : loadBrowse(nearest),
    loadFilterPreviews(params),
  ]);
  const shelf =
    result.ok && nearby?.ok && result.page.total >= SHELF_MIN_TOTAL
      ? nearby.page.pets.slice(0, SHELF_SIZE)
      : [];

  return (
    <PageTransition>
      <PageGrid>
        <FilterParamsProvider>
          <section aria-labelledby="browse-title" className={styles.main}>
            <header className={styles.head}>
              <h1 id="browse-title" tabIndex={-1} className={styles.heading}>
                Every pet looking for a home
              </h1>
              <Link href="/pets/new" className={`${press} ${styles.list}`}>
                <DoodleWord sticker="list" tint="sun" stacked>
                  List a pet
                </DoodleWord>
              </Link>
              <div className={styles.species}>
                <SpeciesPicker />
              </div>
            </header>
            {result.ok ? (
              <>
                <ListStrip page={result.page} previews={previews} />
                {shelf.length > 0 && <NearbyShelf pets={shelf} />}
                <BrowseResults
                  page={result.page}
                  params={params}
                  loadMore={loadMorePets}
                />
                <ToTop focusId="browse-title" />
              </>
            ) : (
              <p className="text-body" role="alert">
                {result.message}
              </p>
            )}
          </section>
        </FilterParamsProvider>
      </PageGrid>
    </PageTransition>
  );
}
