/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes plain HTML, CSS and JS into out/, which any static host can serve.
  output: 'export',
  // Each app screen becomes its own folder with an index.html, so plain static hosts resolve /dashboard and the rest.
  trailingSlash: true,
  // Development only: the cloud preview proxy hostnames, so the dev server's hot reload socket and hydration work there.
  // Add your own preview hostname here if it changes; this list is not used in production.
  allowedDevOrigins: [
    'pv-1577521229f3-a37l-2784122c-3f95-43d9-a4c9-f4f420622ddf.freebuff.site',
    'pv-1577521229f3-a37l-31d2b2f1-4a32-4f9f-954b-7abaffed9ef1.freebuff.site',
    '4djwboy2ae-3000.agent37.app',
    'pv-1577521229f3-a37l-618a9250-169d-4a05-8be1-1dea50ade3a4.freebuff.site'
  ]
};

export default nextConfig;
