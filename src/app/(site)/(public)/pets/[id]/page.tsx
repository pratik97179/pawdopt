import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActor } from "@/composition/auth";
import { PetStage } from "@/ui/features/pet-profile/PetStage";
import { petPage } from "@/ui/features/pet-profile/profileCopy";
import { loadPet } from "./loadPet";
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

/** One pet: who it is, what it answers when asked, and the way to apply. */
export default async function PetProfilePage({ params }: Props) {
  const [result, actor] = await Promise.all([
    loadPet((await params).id),
    getActor(),
  ]);
  if (!result.ok) notFound();
  const { pet, fitReasons } = result.value;

  return (
    <PageTransition>
      <PetStage page={petPage(pet, fitReasons, actor?.userId === pet.owner.id)} />
    </PageTransition>
  );
}
