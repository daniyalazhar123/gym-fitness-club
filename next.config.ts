import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), interest-cohort=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      // Default: nothing allowed unless explicitly listed
      "default-src 'self'",
      // Scripts: self + inline (needed for Next.js hydration).
      // unsafe-eval ONLY in dev (React dev tools need eval for call stacks).
      // In production this MUST be removed — React never uses eval in prod.
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://vapi.ai`,
      // Styles: self + inline (needed for Tailwind SSR)
      "style-src 'self' 'unsafe-inline'",
      // Images: self + https + data URIs (for Next.js Image optimization)
      "img-src 'self' https: data: blob:",
      // Fonts: Google Fonts
      "font-src 'self' https://fonts.gstatic.com",
      // Connect: API endpoints, Vapi, OmniDimension, Cohere
      [
        "connect-src 'self'",
        'https://api.cohere.ai',
        'https://api.groq.com',
        'https://api.vapi.ai',
        'wss://*.vapi.ai',
        'https://omnidim.io',
        'wss://*.omnidim.io',
        'https://api.omnidim.io',
      ].join(' '),
      // Media: audio for voice agent
      "media-src 'self' blob: https://*.vapi.ai https://*.omnidim.io",
      // Frame: none
      "frame-ancestors 'none'",
      // Object: none
      "object-src 'none'",
      // Base URI: self only
      "base-uri 'self'",
      // Form action: self only
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
