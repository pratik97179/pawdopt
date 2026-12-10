import type { Metadata } from "next";
import { Bricolage_Grotesque, Fredoka, Instrument_Serif } from "next/font/google";
import { Splash } from "@/ui/features/splash/Splash";
import { ToastProvider } from "@/ui/design-system/patterns/toast/ToastProvider";
import "@/styles/globals.css";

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
  description: "Adopt dogs and cats from verified shelters in Bengaluru.",
};

/** Root document shell shared by every route. */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${fredoka.variable} ${instrumentSerif.variable}`}>
      <body>
        <Splash />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
