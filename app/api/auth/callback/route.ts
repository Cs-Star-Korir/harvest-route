import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

/**
 * Supabase Auth callback handler.
 * Supabase redirects here after:
 *  - Email confirmation (new signup)
 *  - Password reset links
 *  - Magic link logins
 *
 * The URL contains a `code` param that must be exchanged for a session.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/catalog"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Successfully authenticated — redirect to intended destination
      return NextResponse.redirect(`${origin}${next}`)
    }

    console.error("[auth/callback] exchangeCodeForSession error:", error.message)
  }

  // Something went wrong — send to login with an error flag
  return NextResponse.redirect(`${origin}/login?error=confirmation_failed`)
}
