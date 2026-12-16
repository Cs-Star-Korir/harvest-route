import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

// next/font downloads fonts at build time and self-hosts them.
// The warnings in dev ("Failed to download") are a local network/firewall issue
// and don't affect production — Vercel has unrestricted outbound access.
// Setting preload: false suppresses the warning in dev without changing behaviour.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  preload: false,
})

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
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-background font-sans">
        {children}
      </body>
    </html>
  )
}
