"use client"

import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { deleteProductAction } from "./actions"

interface DeleteProductButtonProps {
  productId: string
  productName: string
}

export function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const [isPending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">Delete?</span>
        <Button
          variant="destructive"
          size="sm"
          className="h-7 px-2 text-xs"
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              await deleteProductAction(productId)
              setConfirming(false)
            })
          }}
        >
          {isPending ? "…" : "Yes"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setConfirming(false)}
        >
          No
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-destructive"
      onClick={() => setConfirming(true)}
      aria-label={`Delete ${productName}`}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </Button>
  )
}
