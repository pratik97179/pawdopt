import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Pawdopt", template: "%s · Pawdopt" },
  description: "Adopt dogs and cats from verified shelters in Bengaluru.",
};

/** Root document shell shared by every route. */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
