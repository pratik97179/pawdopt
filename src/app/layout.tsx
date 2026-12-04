import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import '@/styles/tokens.css';
import './globals.css';

const fredoka = Fredoka({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-fredoka' });
const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: { default: 'Pawdopt', template: '%s · Pawdopt' },
  description: 'Meet shelter pets near you, plan a visit, and bring a friend home.',
};

export const viewport: Viewport = {
  themeColor: '#F6F1E7',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
