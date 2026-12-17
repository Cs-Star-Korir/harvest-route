import type { Metadata } from 'next'
import './globals.css'

// Google Fonts are blocked on the local dev network (university firewall).
// In dev we use CSS variable fallbacks defined in globals.css.
// On Vercel, next/font downloads and self-hosts the fonts at build time.
// The font variables --font-inter and --font-playfair are set via CSS fallbacks
// so the design tokens still apply locally.

export const metadata: Metadata = {
  title: {
    template: '%s | Harvest Route',
    default: 'Harvest Route — Premium Cereals',
  },
  description: 'Premium cereal products sourced from South Africa, delivered to your door in Kenya.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://harvest-route-lilac.vercel.app'),
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans">
        {children}
      </body>
    </html>
  )
}
