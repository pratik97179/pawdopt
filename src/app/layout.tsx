import type { Metadata } from "next";
import { Bricolage_Grotesque, Fredoka, Instrument_Serif } from "next/font/google";
import { Toaster } from "@/ui/system/compositions/Toaster/Toaster";
import { Splash } from "@/ui/features/splash/Splash";
import { VISIT_SCRIPT } from "@/ui/features/splash/visit";
import "@/styles/globals.css";
import "@/styles/transitions.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Pawdopt", template: "%s · Pawdopt" },
  description: "Adopt dogs and cats from people and fosters in Bengaluru.",
};

/**
 * Root document shell shared by every route. The splash lives here so it is
 * the first thing painted on whichever page a visit starts, above every
 * loading boundary. The script ahead of it hides it when the load continues a
 * visit, and marks the root element, which React must not treat as a mismatch.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${fredoka.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: VISIT_SCRIPT }} />
        <Splash />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
