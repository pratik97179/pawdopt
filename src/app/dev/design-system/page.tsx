import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompositionShowcases } from "@/ui/system/showcase/CompositionShowcases";
import { PrimitiveShowcases } from "@/ui/system/showcase/PrimitiveShowcases";

export const metadata: Metadata = { title: "Design system" };

/** Development-only gallery of the design system. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main>
      <PrimitiveShowcases />
      <CompositionShowcases />
    </main>
  );
}
