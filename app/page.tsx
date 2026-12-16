import { redirect } from 'next/navigation'

/**
 * Root redirect — sends visitors straight to the storefront.
 * The actual home page lives at app/(store)/page.tsx
 */
export default function RootPage() {
  redirect('/catalog')
}
