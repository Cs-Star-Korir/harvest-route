"use client"

import { useState, useTransition, useRef } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Upload, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Stepper } from "@/components/ui/stepper"
import { toSlug } from "@/lib/utils"
import type { CategoryRow } from "@/types/database"

const STEPS = [
  { label: "Details", description: "Name, category, price" },
  { label: "Description", description: "Description and tags" },
  { label: "Image", description: "Upload product photo" },
  { label: "Review", description: "Confirm and publish" },
]

interface ProductFormProps {
  categories: Pick<CategoryRow, "id" | "name">[]
  onSubmit: (formData: FormData) => Promise<{ success: false; error: string; fieldErrors?: Record<string, string> } | { success: true }>
  defaultValues?: {
    name?: string; slug?: string; description?: string; price?: number
    stock_count?: number; category_id?: string; tags?: string; is_active?: boolean
  }
  mode?: "create" | "edit"
}

export function ProductForm({ categories, onSubmit, defaultValues = {}, mode = "create" }: ProductFormProps) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: defaultValues.name ?? "",
    slug: defaultValues.slug ?? "",
    description: defaultValues.description ?? "",
    price: defaultValues.price?.toString() ?? "",
    stock_count: defaultValues.stock_count?.toString() ?? "0",
    category_id: defaultValues.category_id ?? "",
    tags: defaultValues.tags ?? "",
    is_active: defaultValues.is_active ?? true,
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  function update(field: keyof typeof form, value: string | boolean) {
    setForm((prev) => {
      const updated = { ...prev, [field]: value }
      if (field === "name" && typeof value === "string" && !defaultValues.slug) {
        updated.slug = toSlug(value)
      }
      return updated
    })
    if (typeof value === "string") setFieldErrors((prev) => ({ ...prev, [field]: "" }))
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((p) => ({ ...p, image: "Image must be under 5MB" }))
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setFieldErrors((p) => ({ ...p, image: "" }))
  }

  function validateStep(): boolean {
    const errors: Record<string, string> = {}
    if (step === 0) {
      if (!form.name.trim()) errors.name = "Product name is required"
      if (!form.slug.trim()) errors.slug = "Slug is required"
      if (!form.category_id) errors.category_id = "Select a category"
      if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
        errors.price = "Enter a valid price greater than 0"
      if (isNaN(Number(form.stock_count)) || Number(form.stock_count) < 0)
        errors.stock_count = "Stock cannot be negative"
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleNext() {
    if (validateStep()) setStep((s) => s + 1)
  }

  function handleSubmit() {
    setServerError(null)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)))
    if (imageFile) fd.append("image", imageFile)
    startTransition(async () => {
      const result = await onSubmit(fd)
      if (!result.success) {
        setServerError(result.error)
        if (result.fieldErrors) setFieldErrors(result.fieldErrors)
        // Jump back to step 0 if there are field errors there
        if (result.fieldErrors?.name || result.fieldErrors?.price || result.fieldErrors?.category_id) {
          setStep(0)
        }
      }
    })
  }

  return (
    <div className="max-w-2xl">
      <Stepper steps={STEPS} currentStep={step} className="mb-8" />

      {serverError && (
        <div className="mb-5 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      {/* Step 0 — Core details */}
      {step === 0 && (
        <div className="rounded-xl border border-border bg-white p-6 space-y-5">
          <h2 className="font-semibold text-harvest-bark">Core Details</h2>
          <div className="space-y-1.5">
            <Label htmlFor="name">Product name *</Label>
            <Input id="name" placeholder="e.g. Classic Rolled Oats 1kg" value={form.name}
              onChange={(e) => update("name", e.target.value)} error={fieldErrors.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">URL slug *<span className="ml-1 text-xs text-muted-foreground font-normal">(auto-generated)</span></Label>
            <Input id="slug" placeholder="e.g. classic-rolled-oats-1kg" value={form.slug}
              onChange={(e) => update("slug", e.target.value)} error={fieldErrors.slug} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category_id">Category *</Label>
            <select
              id="category_id"
              value={form.category_id}
              onChange={(e) => update("category_id", e.target.value)}
              className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${fieldErrors.category_id ? "border-destructive" : ""}`}
            >
              <option value="">Select a category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {fieldErrors.category_id && <p className="text-xs text-destructive">{fieldErrors.category_id}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (KES) *</Label>
              <Input id="price" type="number" min="0" step="0.01" placeholder="e.g. 580" value={form.price}
                onChange={(e) => update("price", e.target.value)} error={fieldErrors.price} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stock_count">Stock count *</Label>
              <Input id="stock_count" type="number" min="0" step="1" placeholder="e.g. 50" value={form.stock_count}
                onChange={(e) => update("stock_count", e.target.value)} error={fieldErrors.stock_count} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={(e) => update("is_active", e.target.checked)}
              className="h-4 w-4 rounded border-border accent-harvest-green" />
            List this product as active (visible to customers)
          </label>
        </div>
      )}

      {/* Step 1 — Description */}
      {step === 1 && (
        <div className="rounded-xl border border-border bg-white p-6 space-y-5">
          <h2 className="font-semibold text-harvest-bark">Description & Tags</h2>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Describe the product — origin, texture, taste, uses…" rows={5}
              value={form.description} onChange={(e) => update("description", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags <span className="text-xs text-muted-foreground font-normal">(comma-separated)</span></Label>
            <Input id="tags" placeholder="e.g. oats, gluten-free, breakfast" value={form.tags}
              onChange={(e) => update("tags", e.target.value)} />
            <p className="text-xs text-muted-foreground">Tags are used in customer search.</p>
          </div>
        </div>
      )}

      {/* Step 2 — Image */}
      {step === 2 && (
        <div className="rounded-xl border border-border bg-white p-6 space-y-5">
          <h2 className="font-semibold text-harvest-bark">Product Image</h2>
          <div
            className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-harvest-cream/40 p-8 cursor-pointer hover:border-harvest-green hover:bg-harvest-cream/80 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {imagePreview ? (
              <div className="relative w-full aspect-square max-w-xs overflow-hidden rounded-lg">
                <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              </div>
            ) : (
              <>
                <Package className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-harvest-bark">Click to upload image</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP — max 5MB</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>
          {imagePreview && (
            <Button variant="ghost" size="sm" onClick={() => { setImageFile(null); setImagePreview(null) }}>
              Remove image
            </Button>
          )}
          {fieldErrors.image && <p className="text-xs text-destructive">{fieldErrors.image}</p>}
          <p className="text-xs text-muted-foreground">Image is optional — a placeholder will be shown if not provided.</p>
        </div>
      )}

      {/* Step 3 — Review */}
      {step === 3 && (
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-semibold text-harvest-bark">Review & Publish</h2>
          <div className="space-y-2 text-sm">
            {[
              ["Name", form.name], ["Slug", form.slug],
              ["Category", categories.find((c) => c.id === form.category_id)?.name ?? "—"],
              ["Price", `KES ${form.price}`], ["Stock", form.stock_count],
              ["Tags", form.tags || "None"],
              ["Status", form.is_active ? "✅ Active" : "⬛ Inactive"],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex justify-between border-b border-border/50 pb-1.5">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium text-harvest-bark">{value}</span>
              </div>
            ))}
            {imagePreview && (
              <div className="relative h-20 w-20 overflow-hidden rounded-lg mt-2">
                <Image src={imagePreview} alt="Product" fill className="object-cover" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3 mt-5">
        {step > 0 && (
          <Button variant="harvest-outline" size="lg" onClick={() => setStep((s) => s - 1)} disabled={isPending} className="flex-1">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button variant="harvest" size="lg" onClick={handleNext} className="flex-1">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="harvest" size="lg" onClick={handleSubmit} disabled={isPending} className="flex-1">
            {isPending ? "Saving…" : mode === "create" ? "Publish Product" : "Save Changes"}
          </Button>
        )}
      </div>
    </div>
  )
}
