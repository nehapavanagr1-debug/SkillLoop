import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkillLoop — Learn a skill. Earn credits. Build something real.',
  description:
    'SkillLoop helps students learn web design, graphic design or basic coding in nine short lessons. Pass a lesson to earn 30 Skill Credits, then unlock a project guide for 60 credits and launch a real project for your school or community.',
  generator: '8B Templates',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    title: 'SkillLoop — Learn a skill. Earn credits. Build something real.',
    description:
      'Nine short lessons in web design, graphic design and basic coding. Earn 30 Skill Credits per lesson passed and unlock a project guide for 60 credits.'
  },
  twitter: { card: 'summary' }
};

// Runs before the first paint, as in the HTML version: scroll motion is switched on only where the browser has
// CSS scroll-driven animations and the visitor has not asked for reduced motion. The CSS reads html[data-8b-live].
const motionGate = "if (matchMedia('(prefers-reduced-motion: no-preference)').matches && CSS.supports('animation-timeline: view()')) document.documentElement.setAttribute('data-8b-live', '');";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preload" href="https://fonts.gstatic.com/s/hostgrotesk/v5/co3BmWBnlCJ3U42vbbfdwMjZpFjm.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="https://fonts.gstatic.com/s/pliant/v1/R70GjyYdl_WLNKb6P3NMSLcvUCb5T939jWK79w.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: motionGate }} />
        {/* Runtime settings (Supabase URL and anon key) from public/config.js. Env vars are read first. */}
        <Script src="/config.js" strategy="beforeInteractive" />
      </head>
      <body>
        {children}
        <Script src="/fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
