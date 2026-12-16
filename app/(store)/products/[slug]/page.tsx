import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, Package, Shield, Truck, RotateCcw } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { formatKES } from "@/lib/utils"
import { AddToCartSection } from "./add-to-cart-section"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from("products")
    .select("name, description")
    .eq("slug", slug)
    .single()

  if (!data) return { title: "Product not found" }
  return { title: data.name, description: data.description ?? undefined }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: product } = await supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single()

  if (!product) notFound()

  const inStock = product.stock_count > 0
  const lowStock = product.stock_count > 0 && product.stock_count <= 5

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/catalog" className="inline-flex items-center gap-1 hover:text-harvest-green transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" /> Shop
        </Link>
        {product.categories && (
          <>
            <span>/</span>
            <Link
              href={`/catalog?category=${product.categories.slug}`}
              className="hover:text-harvest-green transition-colors"
            >
              {product.categories.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground font-medium truncate max-w-[180px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Product image */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-harvest-cream">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-20 w-20 text-muted-foreground/20" />
            </div>
          )}
          {!inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl">
              <span className="rounded-full bg-white/90 px-4 py-1.5 font-semibold">
                Out of stock
              </span>
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col gap-5">
          {product.categories && (
            <Link
              href={`/catalog?category=${product.categories.slug}`}
              className="text-sm font-semibold uppercase tracking-wide text-harvest-green hover:underline w-fit"
            >
              {product.categories.name}
            </Link>
          )}

          <h1 className="font-display text-3xl font-bold text-harvest-bark leading-tight">
            {product.name}
          </h1>

          <p className="text-3xl font-bold text-harvest-bark">
            {formatKES(product.price)}
          </p>

          {/* Stock status */}
          <div className="flex items-center gap-2">
            {inStock ? (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-emerald-700">
                  {lowStock ? `Only ${product.stock_count} left in stock` : "In stock"}
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-red-400" />
                <span className="text-sm font-medium text-red-600">Out of stock</span>
              </>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-muted-foreground leading-relaxed text-sm">
              {product.description}
            </p>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="rounded-full bg-harvest-cream border border-border px-2.5 py-0.5 text-xs text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Add to cart — client island */}
          <AddToCartSection product={product} inStock={inStock} />

          {/* Trust signals — directly below the buy button */}
          <div className="rounded-xl border border-border bg-harvest-cream/60 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-harvest-bark">
              Why shop with us
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <TrustItem icon={<Shield className="h-4 w-4" />} title="Verified Quality" desc="Sourced directly from certified South African farms" />
              <TrustItem icon={<span className="text-sm">🔒</span>} title="M-Pesa Secure" desc="Payment confirmed server-side before order is placed" />
              <TrustItem icon={<Truck className="h-4 w-4" />} title="Nairobi Delivery" desc="Dispatched within 24 hours of confirmed payment" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TrustItem({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 text-harvest-green flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-semibold text-harvest-bark">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}
