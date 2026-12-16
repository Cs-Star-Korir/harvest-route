import { createServiceClient } from "@/lib/supabase/server"
import Link from "next/link"
import Image from "next/image"
import { Plus, Pencil, Package, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatKES } from "@/lib/utils"
import { DeleteProductButton } from "./delete-product-button"

export default async function AdminProductsPage() {
  const supabase = createServiceClient()

  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-harvest-bark">Products</h1>
          <p className="text-sm text-muted-foreground">{products?.length ?? 0} active products</p>
        </div>
        <Button variant="harvest" size="sm" asChild>
          <Link href="/admin/products/new" className="gap-1.5">
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Category</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Price</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Stock</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products?.map((product) => (
              <tr key={product.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 flex-shrink-0 rounded-lg overflow-hidden bg-harvest-cream">
                      {product.image_url ? (
                        <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="40px" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-harvest-bark line-clamp-1">{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <span className="text-muted-foreground text-xs">{(product.categories as any)?.name ?? "—"}</span>
                </td>
                <td className="px-4 py-3 text-right font-medium">{formatKES(product.price)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-semibold text-xs ${product.stock_count <= 5 ? "text-amber-600" : "text-foreground"}`}>
                    {product.stock_count <= 5 && <AlertTriangle className="inline h-3 w-3 mr-0.5" />}
                    {product.stock_count}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/admin/products/${product.id}/edit`} aria-label="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <DeleteProductButton productId={product.id} productName={product.name} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!products || products.length === 0) && (
          <div className="py-16 text-center text-muted-foreground">
            <Package className="mx-auto h-10 w-10 opacity-20 mb-3" />
            <p className="text-sm">No products yet.</p>
            <Button variant="harvest" size="sm" className="mt-3" asChild>
              <Link href="/admin/products/new">Add your first product</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
