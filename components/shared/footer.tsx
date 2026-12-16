import Link from "next/link"
import { Leaf } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-harvest-cream mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-harvest-green">
                <Leaf className="h-3.5 w-3.5 text-harvest-cream" />
              </div>
              <span className="font-display text-base font-bold text-harvest-bark">Harvest Route</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium cereals sourced directly from South African farms,<br />
              delivered to your door across Kenya.
            </p>
          </div>

          {/* Shop */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-harvest-bark uppercase tracking-wide">Shop</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/catalog" className="hover:text-harvest-green transition-colors">All products</Link></li>
              <li><Link href="/catalog?category=oats" className="hover:text-harvest-green transition-colors">Oats</Link></li>
              <li><Link href="/catalog?category=muesli" className="hover:text-harvest-green transition-colors">Muesli</Link></li>
              <li><Link href="/catalog?category=granola" className="hover:text-harvest-green transition-colors">Granola</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-harvest-bark uppercase tracking-wide">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/register" className="hover:text-harvest-green transition-colors">Create account</Link></li>
              <li><Link href="/login" className="hover:text-harvest-green transition-colors">Sign in</Link></li>
              <li><Link href="/orders" className="hover:text-harvest-green transition-colors">My orders</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Harvest Route. All rights reserved.</p>
          <p>Payments secured by M-Pesa · Built in Kenya 🇰🇪</p>
        </div>
      </div>
    </footer>
  )
}
