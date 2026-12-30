import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // Enable compression
  compress: true,
  
  // Enable powered by header removal
  poweredByHeader: false,
  
  // Enable strict mode for better development
  reactStrictMode: true,
  
  // Ensure file tracing stays within this project
  outputFileTracingRoot: __dirname,
  
  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob:",
              "font-src 'self'",
              "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
              // To enable the embedded Portage live demo (app/projects/portage/components/LiveDemo.tsx),
              // replace the line below with:  "frame-src https://YOUR_PORTAGE_DEMO_ORIGIN",
              "frame-src 'none'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
              // Production only. The dev server is plain http://localhost, and
              // Safari applies this directive there too: it rewrote every
              // script, stylesheet, font and image request to https://localhost,
              // which does not exist, so the site rendered with no CSS or
              // JavaScript and images showed a broken "?". Chrome exempts
              // localhost, which is why only Safari broke.
              ...(process.env.NODE_ENV === 'production' ? ["upgrade-insecure-requests"] : []),
            ].join('; '),
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-Robots-Tag',
            value: 'index, follow',
          },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/xml',
          },
        ],
      },
      {
        source: '/llms.txt',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=86400',
          },
        ],
      },
      {
        source: '/llms-full.txt',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=86400',
          },
        ],
      },
      {
        source: '/.well-known/:path*',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
        ],
      },
      {
        source: '/resume.json',
        headers: [
          { key: 'Content-Type', value: 'application/json; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/api/mcp',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
        ],
      },
    ]
  },
  
  // Redirects for better SEO
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/portfolio',
        destination: '/',
        permanent: true,
      },
      {
        source: '/research/multimodal-alzheimers-vqa',
        destination: '/research/memoir-vlm-alzheimers-vqa',
        permanent: true,
      },
    ]
  },

  // Serve /.well-known/llms.txt from the canonical /llms.txt so the two can never
  // drift. beforeFiles runs ahead of the public/ filesystem, making this authoritative
  // even if a static .well-known/llms.txt is ever re-added.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/.well-known/llms.txt',
          destination: '/llms.txt',
        },
        // The blog is hidden until it has real posts: /blogs and every post
        // under it resolve to a route that does not exist, which is a true
        // 404. Calling notFound() inside app/blogs was not enough: the root
        // loading.tsx starts streaming first, so the status went out as 200.
        // The admin page and its endpoints have no login, so they are hidden
        // too, and the handlers refuse in production by themselves (see
        // lib/blogClosed.ts). Add authentication before removing any of these.
        { source: '/blogs', destination: '/_hidden/blogs' },
        { source: '/blogs/:path*', destination: '/_hidden/blogs' },
        ...(process.env.NODE_ENV === 'production'
          ? ['/admin/:path*', '/api/blogs/:path*', '/api/uploads/:path*', '/api/images/:path*'].map((source) => ({
              source,
              destination: '/_hidden/blogs',
            }))
          : []),
      ],
    }
  },

  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['@vercel/analytics', '@vercel/speed-insights', 'framer-motion', 'lucide-react'],
  },
};

export default nextConfig;
