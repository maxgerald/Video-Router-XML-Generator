/**
 * Next.js configuration with ad support
 * Copy this to next.config.js and customize for your ad network
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  // App Router is now stable in Next.js 14, no experimental flag needed
  // File upload size limit is handled by Next.js automatically
  
  // Security headers with ad support
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN' // Changed from DENY to allow ad iframes
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload'
          },
          {
            key: 'Content-Security-Policy',
            // Updated CSP to allow ads (Google AdSense example)
            // Modify script-src, img-src, and frame-src for your ad network
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://pagead2.googlesyndication.com https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://*.googlesyndication.com https://*.google-analytics.com https://*.doubleclick.net https://*.google.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googlesyndication.com",
              "frame-src 'self' https://*.googlesyndication.com https://*.doubleclick.net https://tpc.googlesyndication.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'"
            ].join('; ')
          }
        ]
      }
    ]
  },
  
  // Disable source maps in production for security
  productionBrowserSourceMaps: false,
  
  // Enable compression
  compress: true,
  
  // Disable powered by header
  poweredByHeader: false,
  
  // Optional: Enable static export for simple hosting
  // Uncomment if deploying to static hosting (GitHub Pages, etc.)
  // output: 'export',
  // images: {
  //   unoptimized: true
  // }
}

module.exports = nextConfig

