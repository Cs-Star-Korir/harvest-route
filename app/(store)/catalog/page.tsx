import { createClient } from "@/lib/supabase/server"
import type { Metadata } from "next"
import { CatalogueClient } from "./catalogue-client"

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse premium cereals — oats, muesli, granola and more.",
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q, category } = await searchParams
  const supabase = await createClient()

  // Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name")

  // Build products query
  let query = supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  if (category) {
    const cat = categories?.find((c) => c.slug === category)
    if (cat) query = query.eq("category_id", cat.id)
  }

  if (q) {
    const term = `%${q}%`
    query = query.or(`name.ilike.${term},description.ilike.${term}`)
  }

  const { data: products } = await query

  return (
    <CatalogueClient
      products={products ?? []}
      categories={categories ?? []}
      activeCategory={category ?? null}
      searchQuery={q ?? ""}
    />
  )
}
