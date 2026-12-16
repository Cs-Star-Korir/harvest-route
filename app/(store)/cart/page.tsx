"use client"

import Link from "next/link"
import Image from "next/image"
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/hooks/use-cart"
import { formatKES } from "@/lib/utils"

export default function CartPage() {
  const { items, updateQty, removeItem, totalItems, totalPrice } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-harvest-cream border border-border">
            <ShoppingCart className="h-9 w-9 text-muted-foreground/40" />
          </div>
        </div>
        <h2 className="font-display text-2xl font-bold text-harvest-bark">Your cart is empty</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Looks like you haven&apos;t added any products yet.
        </p>
        <Button variant="harvest" size="lg" className="mt-6" asChild>
          <Link href="/catalog">Start shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl font-bold text-harvest-bark mb-6">
        Your Cart
        <span className="ml-2 text-base font-normal text-muted-foreground">
          ({totalItems} item{totalItems !== 1 ? "s" : ""})
        </span>
      </h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Items list */}
        <div className="md:col-span-2 space-y-3">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex gap-4 rounded-xl border border-border bg-white p-4"
            >
              {/* Image */}
              <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-harvest-cream">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Package className="h-7 w-7 text-muted-foreground/30" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-1 flex-col gap-1 min-w-0">
                <Link
                  href={`/products/${product.slug}`}
                  className="font-medium text-harvest-bark line-clamp-2 text-sm hover:text-harvest-green transition-colors"
                >
                  {product.name}
                </Link>
                <p className="text-sm font-semibold text-harvest-bark">
                  {formatKES(product.price)}
                </p>

                <div className="mt-auto flex items-center justify-between">
                  {/* Qty controls */}
                  <div className="flex items-center rounded-md border border-border overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:bg-harvest-cream disabled:opacity-40 transition-colors"
                      disabled={quantity <= 1}
                      aria-label="Decrease"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:bg-harvest-cream disabled:opacity-40 transition-colors"
                      disabled={quantity >= product.stock_count}
                      aria-label="Increase"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {formatKES(product.price * quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="rounded-xl border border-border bg-white p-5 h-fit space-y-4">
          <h2 className="font-display text-lg font-bold text-harvest-bark">Order Summary</h2>

          <div className="space-y-2 text-sm">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between text-muted-foreground">
                <span className="line-clamp-1 max-w-[140px]">{product.name} ×{quantity}</span>
                <span className="font-medium text-foreground">{formatKES(product.price * quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-harvest-bark text-lg">{formatKES(totalPrice)}</span>
          </div>

          <Button variant="harvest" size="lg" className="w-full gap-2" asChild>
            <Link href="/checkout">
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            🔒 Secured by M-Pesa
          </p>
        </div>
      </div>
    </div>
  )
}
