import type { Metadata } from 'next';
import {
  Barlow_Condensed,
  Big_Shoulders,
  Bungee,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
} from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

// Body text.
const inter = Inter({ variable: '--font-sans', subsets: ['latin'] });
// Page headings, big numbers and rating badges.
const display = Big_Shoulders({
  variable: '--font-display-face',
  subsets: ['latin'],
  weight: ['700', '800', '900'],
});
// Labels, coins, small data.
const mono = JetBrains_Mono({ variable: '--font-mono-face', subsets: ['latin'] });
// The player card's default face.
const card = Barlow_Condensed({
  variable: '--font-card-face',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});
// Faces used by only a few card designs: not preloaded.
const serif = Instrument_Serif({
  variable: '--font-serif',
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  preload: false,
});
const bungee = Bungee({
  variable: '--font-bungee',
  subsets: ['latin'],
  weight: '400',
  preload: false,
});

const FONT_VARS = [inter, display, mono, card, serif, bungee].map((f) => f.variable).join(' ');

export const metadata: Metadata = {
  title: 'Daily Touch',
  description: 'Train every day, level up your player card.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`dark ${FONT_VARS} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
