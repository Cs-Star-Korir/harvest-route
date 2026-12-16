"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Search, SlidersHorizontal, Sprout } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/shared/product-card"
import { cn } from "@/lib/utils"
import { useCallback, useState } from "react"
import type { ProductRow, CategoryRow } from "@/types/database"

interface CatalogueClientProps {
  products: (ProductRow & { categories: { name: string; slug: string } | null })[]
  categories: Pick<CategoryRow, "id" | "name" | "slug">[]
  activeCategory: string | null
  searchQuery: string
}

export function CatalogueClient({
  products,
  categories,
  activeCategory,
  searchQuery,
}: CatalogueClientProps) {
  const router = useRouter()
  const [localSearch, setLocalSearch] = useState(searchQuery)

  const navigate = useCallback(
    (params: { q?: string; category?: string | null }) => {
      const sp = new URLSearchParams()
      if (params.q) sp.set("q", params.q)
      if (params.category) sp.set("category", params.category)
      router.push(`/catalog${sp.toString() ? `?${sp}` : ""}`)
    },
    [router]
  )

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate({ q: localSearch || undefined, category: activeCategory })
  }

  function handleCategory(slug: string | null) {
    navigate({ q: localSearch || undefined, category: slug })
  }

  const hasFilters = !!activeCategory || !!searchQuery

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-harvest-bark">
          {activeCategory
            ? (categories.find((c) => c.slug === activeCategory)?.name ?? "Products")
            : searchQuery
            ? `Results for "${searchQuery}"`
            : "All Products"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {products.length} product{products.length !== 1 ? "s" : ""} found
        </p>
      </div>

      {/* Search + filters row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search cereals…"
              className="pl-9"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="harvest" size="default">
            Search
          </Button>
        </form>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground"
            onClick={() => { setLocalSearch(""); navigate({}) }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Clear filters
          </Button>
        )}
      </div>

      {/* Category chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => handleCategory(null)}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            !activeCategory
              ? "border-harvest-green bg-harvest-green text-harvest-cream"
              : "border-border bg-background text-muted-foreground hover:border-harvest-green hover:text-harvest-green"
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategory(cat.slug)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              activeCategory === cat.slug
                ? "border-harvest-green bg-harvest-green text-harvest-cream"
                : "border-border bg-background text-muted-foreground hover:border-harvest-green hover:text-harvest-green"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product grid or empty state */}
      {products.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          activeCategory={activeCategory}
          categoryName={categories.find((c) => c.slug === activeCategory)?.name}
          searchQuery={searchQuery}
          onClear={() => { setLocalSearch(""); navigate({}) }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={product.categories?.name}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Smart Empty State ──────────────────────────────────────────────────────────
function EmptyState({
  hasFilters,
  activeCategory,
  categoryName,
  searchQuery,
  onClear,
}: {
  hasFilters: boolean
  activeCategory: string | null
  categoryName?: string
  searchQuery: string
  onClear: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-harvest-cream/50 py-20 px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-harvest-green/10">
        <Sprout className="h-8 w-8 text-harvest-green" />
      </div>

      {hasFilters ? (
        <>
          <h3 className="font-display text-xl font-bold text-harvest-bark">
            {searchQuery
              ? `No results for "${searchQuery}"`
              : `No ${categoryName ?? "products"} yet`}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            {searchQuery
              ? "Try a different keyword — or browse all products below."
              : `${categoryName ? `The ${categoryName} category` : "This category"} is freshly planted — new products are coming soon.`}
          </p>
          <Button
            variant="harvest-outline"
            size="sm"
            className="mt-5"
            onClick={onClear}
          >
            Browse all products
          </Button>
        </>
      ) : (
        <>
          <h3 className="font-display text-xl font-bold text-harvest-bark">
            Our shelves are being stocked
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            Premium products are on their way. Check back soon or sign up to be
            notified when we launch.
          </p>
          <Button variant="harvest" size="sm" className="mt-5" asChild>
            <a href="/register">Get notified at launch</a>
          </Button>
        </>
      )}
    </div>
  )
}
