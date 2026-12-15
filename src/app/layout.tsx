import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Pathfinder Pro: find your tech career path',
    template: '%s · Pathfinder Pro',
  },
  description:
    'Answer 11 short questions and get a ranked match across 10 tech specializations, with skills, salaries and career growth for each.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-line pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-muted sm:px-6">
            Salary figures are indicative US averages. Treat them as a starting point.
          </div>
        </footer>
      </body>
    </html>
  );
}
