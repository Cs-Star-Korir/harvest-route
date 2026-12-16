"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth"

export type ActionResult =
  | { success: true; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string> }

// ── Register ──────────────────────────────────────────────────────────────────
export type RegisterResult =
  | { success: true; requiresConfirmation: boolean }
  | { success: false; error: string; fieldErrors?: Record<string, string> }

export async function registerAction(
  formData: FormData
): Promise<RegisterResult> {
  const raw = {
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
  }

  const result = registerSchema.safeParse(raw)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    result.error.errors.forEach((e) => {
      if (e.path[0]) fieldErrors[String(e.path[0])] = e.message
    })
    return { success: false, error: "Please fix the errors below.", fieldErrors }
  }

  const { full_name, email, phone, password } = result.data
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, phone },
    },
  })

  if (error) {
    if (
      error.message.toLowerCase().includes("already registered") ||
      error.message.toLowerCase().includes("already been registered")
    ) {
      return {
        success: false,
        error: "An account with this email already exists.",
        fieldErrors: { email: "This email is already registered." },
      }
    }
    return { success: false, error: error.message }
  }

  // If session is null, Supabase requires email confirmation before login
  const requiresConfirmation = !data.session

  if (!requiresConfirmation) {
    // Email confirmation is disabled — user is immediately logged in
    redirect("/catalog")
  }

  // Email confirmation required — tell the client to show the check-email screen
  return { success: true, requiresConfirmation: true }
}

// ── Login ─────────────────────────────────────────────────────────────────────
export async function loginAction(
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  }

  const result = loginSchema.safeParse(raw)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    result.error.errors.forEach((e) => {
      if (e.path[0]) fieldErrors[String(e.path[0])] = e.message
    })
    return { success: false, error: "Please fix the errors below.", fieldErrors }
  }

  const { email, password } = result.data
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return {
      success: false,
      error: "Incorrect email or password.",
      fieldErrors: { email: " ", password: "Incorrect email or password." },
    }
  }

  // Check role and redirect accordingly
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .single()

  const role = (profile as { role?: string } | null)?.role
  if (role === "admin" || role === "super_admin") {
    redirect("/admin")
  }

  redirect("/catalog")
}

// ── Logout ────────────────────────────────────────────────────────────────────
export async function logoutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

// ── Forgot password ───────────────────────────────────────────────────────────
export async function forgotPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  const raw = { email: formData.get("email") }
  const result = forgotPasswordSchema.safeParse(raw)

  if (!result.success) {
    return {
      success: false,
      error: "Please enter a valid email address.",
      fieldErrors: { email: result.error.errors[0]?.message },
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(result.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?next=/reset-password`,
  })

  // Always return success to avoid email enumeration
  if (error) console.error("[auth] resetPasswordForEmail error:", error.message)
  return {
    success: true,
    message: "If that email is registered, a reset link has been sent.",
  }
}

// ── Reset password ────────────────────────────────────────────────────────────
export async function resetPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
  }

  const result = resetPasswordSchema.safeParse(raw)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    result.error.errors.forEach((e) => {
      if (e.path[0]) fieldErrors[String(e.path[0])] = e.message
    })
    return { success: false, error: "Please fix the errors below.", fieldErrors }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  })

  if (error) {
    return { success: false, error: "Failed to update password. Please request a new reset link." }
  }

  redirect("/login?reset=success")
}
