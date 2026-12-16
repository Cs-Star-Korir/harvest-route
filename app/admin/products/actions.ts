"use server"

import { createServiceClient, createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { productSchema } from "@/lib/validations/product"
import { logAdminAction } from "@/lib/audit"
import { toSlug } from "@/lib/utils"

export type ProductActionResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string> }

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")
  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single()
  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) redirect("/")
  return user
}

export async function createProductAction(formData: FormData): Promise<ProductActionResult> {
  const admin = await getAdminUser()
  const serviceClient = createServiceClient()

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug") || toSlug(String(formData.get("name"))),
    description: formData.get("description") || undefined,
    price: Number(formData.get("price")),
    stock_count: Number(formData.get("stock_count")),
    category_id: formData.get("category_id"),
    tags: formData.get("tags") || undefined,
    is_active: formData.get("is_active") === "true",
  }

  const result = productSchema.safeParse(raw)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    result.error.errors.forEach((e) => {
      if (e.path[0]) fieldErrors[String(e.path[0])] = e.message
    })
    return { success: false, error: "Please fix the errors below.", fieldErrors }
  }

  const { tags: tagsStr, ...rest } = result.data
  const tags = tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : null

  // Handle image upload
  let image_url: string | null = null
  const imageFile = formData.get("image") as File | null
  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop()
    const path = `products/${rest.slug}-${Date.now()}.${ext}`
    const { data: uploadData, error: uploadError } = await serviceClient.storage
      .from("product-images")
      .upload(path, imageFile, { upsert: true })
    if (!uploadError && uploadData) {
      const { data: urlData } = serviceClient.storage
        .from("product-images")
        .getPublicUrl(uploadData.path)
      image_url = urlData.publicUrl
    }
  }

  const { data: product, error } = await serviceClient
    .from("products")
    .insert({ ...rest, tags, image_url })
    .select("id")
    .single()

  if (error) {
    if (error.message.includes("unique")) {
      return { success: false, error: "A product with this slug already exists.", fieldErrors: { slug: "Slug already in use." } }
    }
    return { success: false, error: "Failed to create product." }
  }

  await logAdminAction({
    adminId: admin.id,
    action: "PRODUCT_CREATED",
    entityType: "product",
    entityId: product?.id,
    details: { name: rest.name, price: rest.price },
  })

  redirect("/admin/products")
}

export async function updateProductAction(productId: string, formData: FormData): Promise<ProductActionResult> {
  const admin = await getAdminUser()
  const serviceClient = createServiceClient()

  // Get current product for audit log diff
  const { data: existing } = await serviceClient.from("products").select("*").eq("id", productId).single()

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    price: Number(formData.get("price")),
    stock_count: Number(formData.get("stock_count")),
    category_id: formData.get("category_id"),
    tags: formData.get("tags") || undefined,
    is_active: formData.get("is_active") === "true",
  }

  const result = productSchema.safeParse(raw)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    result.error.errors.forEach((e) => {
      if (e.path[0]) fieldErrors[String(e.path[0])] = e.message
    })
    return { success: false, error: "Please fix the errors below.", fieldErrors }
  }

  const { tags: tagsStr, ...rest } = result.data
  const tags = tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : null

  // Handle new image
  let image_url = existing?.image_url ?? null
  const imageFile = formData.get("image") as File | null
  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop()
    const path = `products/${rest.slug}-${Date.now()}.${ext}`
    const { data: uploadData, error: uploadError } = await serviceClient.storage
      .from("product-images")
      .upload(path, imageFile, { upsert: true })
    if (!uploadError && uploadData) {
      const { data: urlData } = serviceClient.storage
        .from("product-images")
        .getPublicUrl(uploadData.path)
      image_url = urlData.publicUrl
    }
  }

  const { error } = await serviceClient
    .from("products")
    .update({ ...rest, tags, image_url })
    .eq("id", productId)

  if (error) return { success: false, error: "Failed to update product." }

  await logAdminAction({
    adminId: admin.id,
    action: "PRODUCT_UPDATED",
    entityType: "product",
    entityId: productId,
    details: {
      before: { name: existing?.name, price: existing?.price, stock_count: existing?.stock_count },
      after: { name: rest.name, price: rest.price, stock_count: rest.stock_count },
    },
  })

  redirect("/admin/products")
}

export async function deleteProductAction(productId: string): Promise<ProductActionResult> {
  const admin = await getAdminUser()
  const serviceClient = createServiceClient()

  const { data: existing } = await serviceClient.from("products").select("name").eq("id", productId).single()

  // Soft delete — set is_active = false
  const { error } = await serviceClient
    .from("products")
    .update({ is_active: false })
    .eq("id", productId)

  if (error) return { success: false, error: "Failed to delete product." }

  await logAdminAction({
    adminId: admin.id,
    action: "PRODUCT_DELETED",
    entityType: "product",
    entityId: productId,
    details: { name: existing?.name },
  })

  return { success: true }
}
