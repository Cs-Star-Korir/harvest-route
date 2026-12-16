"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Leaf, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { forgotPasswordAction } from "../actions"

export default function ForgotPasswordPage() {
  const [isPending, startTransition] = useTransition()
  const [submitted, setSubmitted] = useState(false)
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const fd = new FormData()
    fd.append("email", email)
    startTransition(async () => {
      const result = await forgotPasswordAction(fd)
      if (result.success) {
        setSubmitted(true)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <div className="min-h-screen bg-harvest-cream flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <Leaf className="h-8 w-8 text-harvest-green" />
          <span className="font-display text-2xl font-bold text-harvest-bark">Harvest Route</span>
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-border p-8">
        {submitted ? (
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-harvest-green/10">
              <Leaf className="h-7 w-7 text-harvest-green" />
            </div>
            <h2 className="font-display text-xl font-bold text-harvest-bark">Check your email</h2>
            <p className="text-sm text-muted-foreground">
              If <strong>{email}</strong> is registered, we&apos;ve sent a password reset link.
              Check your inbox (and spam folder).
            </p>
            <Link href="/login">
              <Button variant="harvest-outline" className="mt-2 w-full">
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-harvest-bark mb-2">
              Reset your password
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              Enter the email address on your account and we&apos;ll send you a reset link.
            </p>

            {error && (
              <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="harvest"
                size="lg"
                className="w-full"
                disabled={isPending}
              >
                {isPending ? "Sending…" : "Send reset link"}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Link href="/login" className="text-sm text-harvest-green hover:underline inline-flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" /> Back to sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
