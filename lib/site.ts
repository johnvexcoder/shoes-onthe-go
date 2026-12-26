/**
 * Public origin for metadata. An explicit NEXT_PUBLIC_SITE_URL wins; on Vercel
 * production the project's production domain is used (not the per-deployment
 * URL), on previews the deployment URL, and locally localhost.
 */
function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

export const siteUrl = resolveSiteUrl();

export const site = {
  name: 'Shoes On The Go',
  title: 'Shoes On The Go — Interactive 3D Footwear Experience',
  description:
    'An experimental 3D footwear experience combining cinematic motion, real-time interaction, and creative frontend engineering. An independent, noncommercial concept by J0hnvexcoder.',
  author: 'J0hnvexcoder',
  authorUrl: 'https://johnvexcoder.github.io/',
} as const;
