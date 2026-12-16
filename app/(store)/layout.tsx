import { createClient } from "@/lib/supabase/server"
import { CartProvider } from "@/hooks/use-cart"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile: { email: string; full_name: string } | null = null
  if (user) {
    const { data } = await supabase
      .from("users")
      .select("email, full_name")
      .eq("id", user.id)
      .single()
    profile = data
  }

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar user={profile} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </CartProvider>
  )
}
