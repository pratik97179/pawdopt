import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/ui/design-system/layout/Breadcrumbs";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { Gallery } from "@/ui/design-system/patterns/Gallery/Gallery";
import { ApplyPanel } from "@/ui/features/pet-profile/ApplyPanel";
import { PetHeader } from "@/ui/features/pet-profile/PetHeader";
import {
  FitSection,
  NeedsSection,
  StorySection,
} from "@/ui/features/pet-profile/ProfileSections";
import { ShelterBlock } from "@/ui/features/pet-profile/ShelterBlock";
import { loadPet } from "./loadPet";
import styles from "./page.module.css";

type Props = Readonly<{ params: Promise<{ id: string }> }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await loadPet((await params).id);
  if (!result.ok) return { title: "Pet not found" };
  const { name, breed, photos } = result.value.pet;
  return {
    title: `${name}, ${breed.toLowerCase()} for adoption`,
    openGraph: {
      images: photos[0] ? [`${photos[0].pathBase}-1600.webp`] : undefined,
    },
  };
}

/** One pet: photos, fit, story, needs, shelter and how to apply. */
export default async function PetProfilePage({ params }: Props) {
  const result = await loadPet((await params).id);
  if (!result.ok) notFound();
  const { pet, fitReasons } = result.value;
  const kind = pet.species === "dog" ? "Dogs" : "Cats";

  return (
    <div className={styles.page}>
      <PageGrid>
        <div>
          <Breadcrumbs
            items={[
              { label: "Pets", href: "/pets" },
              { label: kind, href: `/pets?species=${pet.species}` },
              { label: pet.name },
            ]}
          />
          <PetHeader pet={pet} />
          <Gallery photos={pet.photos} />
        </div>
      </PageGrid>
      <div className={styles.body}>
        <PageGrid layout="7/5">
          <div>
            <FitSection pet={pet} fitReasons={fitReasons} />
            <StorySection pet={pet} />
            <NeedsSection pet={pet} />
            <ShelterBlock shelter={pet.shelter} />
          </div>
          <div className={styles.side}>
            <ApplyPanel pet={pet} />
          </div>
        </PageGrid>
      </div>
    </div>
  );
}
