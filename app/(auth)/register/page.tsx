"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Eye, EyeOff, Leaf, ArrowRight, ArrowLeft, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Stepper } from "@/components/ui/stepper"
import { registerAction } from "../actions"

const STEPS = [
  { label: "Account", description: "Your login details" },
  { label: "Profile", description: "Your name & phone" },
  { label: "Confirm", description: "Review & submit" },
]

export default function RegisterPage() {
  const [step, setStep] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [registered, setRegistered] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState("")

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  })

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: "" }))
  }

  function validateStep(): boolean {
    const errors: Record<string, string> = {}
    if (step === 0) {
      if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errors.email = "Enter a valid email address"
      if (!form.password || form.password.length < 8)
        errors.password = "Password must be at least 8 characters"
      if (!/[A-Z]/.test(form.password))
        errors.password = "Must contain at least one uppercase letter"
      if (!/[0-9]/.test(form.password))
        errors.password = "Must contain at least one number"
    }
    if (step === 1) {
      if (!form.full_name || form.full_name.length < 2)
        errors.full_name = "Name must be at least 2 characters"
      if (!form.phone || !/^(07|01|\+2547|\+2541)\d{8}$/.test(form.phone))
        errors.phone = "Enter a valid Kenyan phone number (e.g. 0712345678)"
    }
    if (step === 2) {
      if (form.password !== form.confirm_password)
        errors.confirm_password = "Passwords do not match"
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleNext() {
    if (validateStep()) setStep((s) => s + 1)
  }

  function handleBack() {
    setStep((s) => s - 1)
    setServerError(null)
  }

  function handleSubmit() {
    if (!validateStep()) return
    setServerError(null)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    startTransition(async () => {
      const result = await registerAction(fd)
      if (!result.success) {
        setServerError(result.error)
        if (result.fieldErrors) setFieldErrors(result.fieldErrors)
        if (result.fieldErrors?.email || result.fieldErrors?.password) setStep(0)
      } else {
        // success — either redirected (no confirmation) or show check-email screen
        if (result.requiresConfirmation) {
          setRegisteredEmail(form.email)
          setRegistered(true)
        }
        // if !requiresConfirmation, server already called redirect() — nothing to do
      }
    })
  }

  // ── Check email screen ────────────────────────────────────────────────────
  if (registered) {
    return (
      <div className="min-h-screen bg-harvest-cream flex flex-col items-center justify-center px-4 py-12">
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-harvest-green" />
            <span className="font-display text-2xl font-bold text-harvest-bark">Harvest Route</span>
          </div>
        </div>

        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-border p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-harvest-green/10">
            <Mail className="h-8 w-8 text-harvest-green" />
          </div>
          <h1 className="font-display text-2xl font-bold text-harvest-bark mb-2">
            Check your email
          </h1>
          <p className="text-sm text-muted-foreground mb-1">
            We sent a confirmation link to:
          </p>
          <p className="font-semibold text-harvest-bark mb-5">{registeredEmail}</p>
          <p className="text-sm text-muted-foreground mb-6">
            Click the link in the email to verify your account, then come back
            here to sign in. Check your spam folder if you don&apos;t see it
            within a minute.
          </p>

          <Link href="/login">
            <Button variant="harvest" size="lg" className="w-full">
              Go to sign in
            </Button>
          </Link>

          <p className="mt-4 text-xs text-muted-foreground">
            Wrong email?{" "}
            <button
              onClick={() => { setRegistered(false); setStep(0) }}
              className="text-harvest-green hover:underline"
            >
              Start over
            </button>
          </p>
        </div>
      </div>
    )
  }

  // ── Multi-step registration form ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-harvest-cream flex flex-col items-center justify-center px-4 py-12">
      {/* Brand header */}
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <Leaf className="h-8 w-8 text-harvest-green" />
          <span className="font-display text-2xl font-bold text-harvest-bark">
            Harvest Route
          </span>
        </div>
        <p className="text-sm text-muted-foreground">Premium cereals, delivered to your door</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-border p-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-harvest-bark mb-1">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground">
            Step {step + 1} of {STEPS.length} — {STEPS[step].description}
          </p>
        </div>

        <Stepper steps={STEPS} currentStep={step} className="mb-8" />

        {serverError && (
          <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
            {serverError}
          </div>
        )}

        {/* Step 0 — Account details */}
        {step === 0 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                error={fieldErrors.email}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  error={fieldErrors.password}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button variant="harvest" size="lg" className="w-full mt-2" onClick={handleNext}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Step 1 — Profile */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Full name</Label>
              <Input
                id="full_name"
                type="text"
                placeholder="e.g. Jane Kamau"
                autoComplete="name"
                value={form.full_name}
                onChange={(e) => update("full_name", e.target.value)}
                error={fieldErrors.full_name}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">
                Phone number
                <span className="ml-1 text-xs text-muted-foreground font-normal">
                  (used for M-Pesa payments)
                </span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="e.g. 0712345678"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                error={fieldErrors.phone}
              />
            </div>
            <div className="flex gap-3 mt-2">
              <Button variant="harvest-outline" size="lg" className="flex-1" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button variant="harvest" size="lg" className="flex-1" onClick={handleNext}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2 — Confirm */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="rounded-lg bg-harvest-cream border border-border p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium truncate max-w-[200px]">{form.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{form.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium">{form.phone}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm_password">Confirm password</Label>
              <Input
                id="confirm_password"
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={form.confirm_password}
                onChange={(e) => update("confirm_password", e.target.value)}
                error={fieldErrors.confirm_password}
              />
            </div>

            <div className="flex gap-3 mt-2">
              <Button
                variant="harvest-outline"
                size="lg"
                className="flex-1"
                onClick={handleBack}
                disabled={isPending}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                variant="harvest"
                size="lg"
                className="flex-1"
                onClick={handleSubmit}
                disabled={isPending}
              >
                {isPending ? "Creating account…" : "Create account"}
              </Button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-harvest-green hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
