import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActor } from "@/composition/auth";
import { Breadcrumbs } from "@/ui/features/layout/Breadcrumbs";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { Gallery } from "@/ui/pets/Gallery/Gallery";
import { ApplyPanel } from "@/ui/features/pet-profile/ApplyPanel";
import { OwnPetPanel } from "@/ui/features/pet-profile/OwnPetPanel";
import { PetHeader } from "@/ui/features/pet-profile/PetHeader";
import {
  FitSection,
  NeedsSection,
  StorySection,
} from "@/ui/features/pet-profile/ProfileSections";
import { OwnerBlock } from "@/ui/features/pet-profile/OwnerBlock";
import { loadPet } from "./loadPet";
import styles from "./page.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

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

/** One pet: photos, fit, story, needs, owner and how to apply. */
export default async function PetProfilePage({ params }: Props) {
  const [result, actor] = await Promise.all([
    loadPet((await params).id),
    getActor(),
  ]);
  if (!result.ok) notFound();
  const { pet, fitReasons } = result.value;
  const kind = pet.species === "dog" ? "Dogs" : "Cats";

  return (
    <PageTransition>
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
            <Gallery petId={pet.id} photos={pet.photos} />
          </div>
        </PageGrid>
        <div className={styles.body}>
          <PageGrid layout="7/5">
            <div>
              <FitSection pet={pet} fitReasons={fitReasons} />
              <StorySection pet={pet} />
              <NeedsSection pet={pet} />
              <OwnerBlock owner={pet.owner} area={pet.area} />
            </div>
            <div className={styles.side}>
              {actor?.userId === pet.owner.id ? (
                <OwnPetPanel pet={pet} />
              ) : (
                <ApplyPanel pet={pet} />
              )}
            </div>
          </PageGrid>
        </div>
      </div>
    </PageTransition>
  );
}
