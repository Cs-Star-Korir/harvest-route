"use client"

import Image from "next/image"
import Link from "next/link"
import { ShoppingCart, Package, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/hooks/use-cart"
import { formatKES } from "@/lib/utils"
import type { ProductRow } from "@/types/database"

interface ProductCardProps {
  product: ProductRow
  categoryName?: string
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { addItem } = useCart()
  const inStock = product.stock_count > 0
  const lowStock = product.stock_count > 0 && product.stock_count <= 5

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] bg-harvest-cream overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground">
              Out of stock
            </span>
          </div>
        )}
        {lowStock && inStock && (
          <div className="absolute top-2 left-2">
            <Badge variant="destructive" className="text-[10px] px-2 py-0.5">
              Only {product.stock_count} left
            </Badge>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col p-4 gap-3">
        {categoryName && (
          <span className="text-xs font-medium uppercase tracking-wide text-harvest-green">
            {categoryName}
          </span>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-display font-semibold text-harvest-bark leading-tight line-clamp-2 hover:text-harvest-green transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="font-semibold text-harvest-bark text-lg">
          {formatKES(product.price)}
        </p>

        {/* Trust signals */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="verified" className="text-[10px]">
            <Shield className="h-2.5 w-2.5" />
            Verified Quality
          </Badge>
          <Badge variant="secure" className="text-[10px]">
            🔒 M-Pesa Secure
          </Badge>
        </div>

        {/* Add to cart */}
        <Button
          variant={inStock ? "harvest" : "outline"}
          size="sm"
          className="mt-auto w-full gap-1.5"
          disabled={!inStock}
          onClick={() => inStock && addItem(product)}
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {inStock ? "Add to cart" : "Out of stock"}
        </Button>
      </div>
    </div>
  )
}
