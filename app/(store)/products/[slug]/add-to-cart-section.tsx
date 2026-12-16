"use client"

import { useState } from "react"
import { Minus, Plus, ShoppingCart, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/hooks/use-cart"
import type { ProductRow } from "@/types/database"

interface AddToCartSectionProps {
  product: ProductRow
  inStock: boolean
}

export function AddToCartSection({ product, inStock }: AddToCartSectionProps) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  function decrement() {
    setQty((q) => Math.max(1, q - 1))
  }
  function increment() {
    setQty((q) => Math.min(product.stock_count, q + 1))
  }

  function handleAdd() {
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="space-y-3">
      {/* Qty selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-muted-foreground">Qty:</span>
        <div className="flex items-center rounded-lg border border-border overflow-hidden">
          <button
            type="button"
            onClick={decrement}
            disabled={qty <= 1}
            className="flex h-9 w-9 items-center justify-center text-muted-foreground hover:bg-harvest-cream disabled:opacity-40 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center text-sm font-semibold">{qty}</span>
          <button
            type="button"
            onClick={increment}
            disabled={qty >= product.stock_count}
            className="flex h-9 w-9 items-center justify-center text-muted-foreground hover:bg-harvest-cream disabled:opacity-40 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Add to cart button */}
      <Button
        variant={added ? "outline" : "harvest"}
        size="xl"
        className={`w-full gap-2 transition-all duration-200 ${added ? "border-emerald-500 text-emerald-600" : ""}`}
        disabled={!inStock}
        onClick={handleAdd}
      >
        {added ? (
          <><Check className="h-4 w-4" /> Added to cart</>
        ) : (
          <><ShoppingCart className="h-4 w-4" /> Add to cart</>
        )}
      </Button>
    </div>
  )
}
