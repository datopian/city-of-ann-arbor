// const { withContentlayer } = require("next-contentlayer");

/** @type {import('next').NextConfig} */
const domains = [
  "ckan-dev",
  "ckan.com",
  "ckan.ann-arbor.dev.datopian.com",
  "ckan.ann-arbor.prod.datopian.com",
  "ckan.a2gov.org",
  "www.a2gov.org",
];
// Clickjacking protection. CSP frame-ancestors takes precedence over
// X-Frame-Options in modern browsers and still lets City of Ann Arbor sites
// embed the portal; X-Frame-Options covers legacy browsers.
const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self' https://a2gov.org https://*.a2gov.org",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  swcMinify: true,
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  images: {
    domains,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  publicRuntimeConfig: {
    DOMAINS: domains, // Make domains accessible at runtime
  },
};

module.exports = nextConfig;
