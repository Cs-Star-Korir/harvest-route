import { createServiceClient } from "@/lib/supabase/server"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ProductForm } from "../product-form"
import { createProductAction } from "../actions"

export default async function NewProductPage() {
  const supabase = createServiceClient()
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name")

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-harvest-green transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <h1 className="font-display text-2xl font-bold text-harvest-bark">Add New Product</h1>
        <p className="text-sm text-muted-foreground">Follow the steps below to publish a new product.</p>
      </div>

      <ProductForm
        categories={categories ?? []}
        onSubmit={createProductAction}
        mode="create"
      />
    </div>
  )
}
