import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignSystemGallery } from "@/ui/design-system/gallery/DesignSystemGallery";

export const metadata: Metadata = { title: "Design system" };

/** Development-only gallery of the design system. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignSystemGallery />;
}
