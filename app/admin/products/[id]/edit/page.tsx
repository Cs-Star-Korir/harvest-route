import { createServiceClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ProductForm } from "../../product-form"
import { updateProductAction } from "../../actions"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createServiceClient()

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("categories").select("id, name").order("name"),
  ])

  if (!product) notFound()

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-harvest-green transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <h1 className="font-display text-2xl font-bold text-harvest-bark">Edit Product</h1>
        <p className="text-sm text-muted-foreground">{product.name}</p>
      </div>

      <ProductForm
        categories={categories ?? []}
        onSubmit={(fd) => updateProductAction(id, fd)}
        mode="edit"
        defaultValues={{
          name: product.name,
          slug: product.slug,
          description: product.description ?? "",
          price: product.price,
          stock_count: product.stock_count,
          category_id: product.category_id,
          tags: product.tags?.join(", ") ?? "",
          is_active: product.is_active,
        }}
      />
    </div>
  )
}
