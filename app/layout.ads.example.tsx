/**
 * Example layout with ad integration
 * Copy relevant parts to app/layout.tsx
 */

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Script from 'next/script'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Videohub XML Builder',
  description: 'Build Blackmagic Videohub routing XML files from paste input',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Replace with your AdSense client ID
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-XXXXXXXXXX'
  const adsEnabled = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true'

  return (
    <html lang="en">
      <head>
        {/* AdSense Script - Only load if ads are enabled */}
        {adsEnabled && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className={inter.className}>
        {/* Header Ad - Above main content */}
        {adsEnabled && (
          <div className="ad-container ad-header bg-gray-100 py-2">
            <ins
              className="adsbygoogle"
              style={{ display: 'block' }}
              data-ad-client={adsenseClientId}
              data-ad-slot="1234567890" // Replace with your ad slot
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
            <Script id="init-header-ad" strategy="afterInteractive">
              {`
                (adsbygoogle = window.adsbygoogle || []).push({});
              `}
            </Script>
          </div>
        )}

        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 py-8">
            {/* Sidebar Ad - Optional, only on larger screens */}
            {adsEnabled && (
              <div className="hidden lg:block fixed right-4 top-20 w-300">
                <div className="ad-container ad-sidebar">
                  <ins
                    className="adsbygoogle"
                    style={{ display: 'block' }}
                    data-ad-client={adsenseClientId}
                    data-ad-slot="0987654321" // Replace with your sidebar ad slot
                    data-ad-format="vertical"
                    data-full-width-responsive="true"
                  />
                  <Script id="init-sidebar-ad" strategy="afterInteractive">
                    {`
                      (adsbygoogle = window.adsbygoogle || []).push({});
                    `}
                  </Script>
                </div>
              </div>
            )}

            <main className={adsEnabled ? 'lg:mr-80' : ''}>
              {children}
            </main>
          </div>
        </div>

        {/* Footer Ad - Below main content */}
        {adsEnabled && (
          <div className="ad-container ad-footer bg-gray-100 py-2 mt-8">
            <ins
              className="adsbygoogle"
              style={{ display: 'block' }}
              data-ad-client={adsenseClientId}
              data-ad-slot="1122334455" // Replace with your footer ad slot
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
            <Script id="init-footer-ad" strategy="afterInteractive">
              {`
                (adsbygoogle = window.adsbygoogle || []).push({});
              `}
            </Script>
          </div>
        )}
      </body>
    </html>
  )
}

/**
 * Instructions:
 * 1. Copy this file to app/layout.tsx (or merge with existing)
 * 2. Replace ad slot IDs with your actual AdSense slots
 * 3. Set NEXT_PUBLIC_ADS_ENABLED=true in .env.local
 * 4. Set NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXX in .env.local
 * 5. Customize ad positions as needed
 */

