import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ToastProvider } from "@/ui/design-system/patterns/toast/ToastProvider";
import "@/styles/globals.css";

// Apple devices use their system font, so the fallback face is not preloaded.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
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
    <html lang="en" className={inter.variable}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
