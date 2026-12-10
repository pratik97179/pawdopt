import { Splash } from "@/ui/features/splash/Splash";

/**
 * Home shell. The splash belongs to Discover: it hands off onto the deck, so
 * it sits above home's loading boundary and paints with the first HTML.
 */
export default function HomeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Splash />
      {children}
    </>
  );
}
