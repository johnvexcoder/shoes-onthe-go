import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { site, siteUrl } from '@/lib/site';
import './globals.css';

const display = localFont({
  src: './fonts/barlow-condensed-700.woff2',
  weight: '700',
  variable: '--font-display',
  fallback: ['Arial Narrow', 'sans-serif'],
  adjustFontFallback: 'Arial',
});

const text = localFont({
  src: [
    { path: './fonts/barlow-400.woff2', weight: '400' },
    { path: './fonts/barlow-500.woff2', weight: '500' },
  ],
  variable: '--font-text',
  fallback: ['system-ui', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author, url: site.authorUrl }],
  creator: site.author,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: site.name,
    title: 'Motion has a form.',
    description:
      'A Creative Development Experiment by J0hnvexcoder. Independent, noncommercial 3D footwear study.',
    images: [
      {
        url: '/social-preview.png',
        width: 1200,
        height: 630,
        alt: 'Shoes On The Go — Motion has a form.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shoes On The Go — Motion has a form.',
    description: 'An independent, noncommercial 3D footwear study by J0hnvexcoder.',
    images: ['/social-preview.png'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#050505',
  colorScheme: 'dark',
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: site.name,
  headline: 'Motion has a form.',
  description: site.description,
  url: siteUrl,
  inLanguage: 'en',
  isAccessibleForFree: true,
  creator: { '@type': 'Person', name: site.author, url: site.authorUrl },
  isBasedOn: {
    '@type': '3DModel',
    name: 'Materials Variants Shoe',
    url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    copyrightHolder: { '@type': 'Organization', name: 'Shopify' },
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <script
          type="application/ld+json"
          // Static, trusted object: no user input reaches this string.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      </body>
    </html>
  );
}
