"use client"

import { useState, useTransition } from "react"
import { updateOrderStatusAction } from "./actions"
import type { OrderStatus } from "@/types/database"

const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ["paid", "cancelled"],
  paid: ["dispatched", "cancelled"],
  dispatched: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
}

interface OrderStatusSelectorProps {
  orderId: string
  currentStatus: OrderStatus
}

export function OrderStatusSelector({ orderId, currentStatus }: OrderStatusSelectorProps) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus)
  const [isPending, startTransition] = useTransition()
  const options = NEXT_STATUSES[status]

  if (options.length === 0) {
    return <span className="text-xs text-muted-foreground">—</span>
  }

  return (
    <select
      value=""
      disabled={isPending}
      onChange={(e) => {
        const newStatus = e.target.value as OrderStatus
        if (!newStatus) return
        startTransition(async () => {
          const result = await updateOrderStatusAction(orderId, newStatus)
          if (result.success) setStatus(newStatus)
        })
      }}
      className="rounded-md border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-harvest-green disabled:opacity-50"
    >
      <option value="">Move to…</option>
      {options.map((s) => (
        <option key={s} value={s} className="capitalize">{s}</option>
      ))}
    </select>
  )
}
