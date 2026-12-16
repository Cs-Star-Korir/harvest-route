export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'customer' | 'admin' | 'super_admin'
export type OrderStatus = 'pending' | 'paid' | 'dispatched' | 'delivered' | 'cancelled'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string
          phone: string
          role: UserRole
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          phone: string
          role?: UserRole
          created_at?: string
        }
        Update: {
          full_name?: string
          phone?: string
          role?: UserRole
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          label: string
          street: string
          city: string
          county: string
          is_default: boolean
        }
        Insert: {
          id?: string
          user_id: string
          label: string
          street: string
          city: string
          county: string
          is_default?: boolean
        }
        Update: {
          label?: string
          street?: string
          city?: string
          county?: string
          is_default?: boolean
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
        }
        Update: {
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
        }
      }
      products: {
        Row: {
          id: string
          category_id: string
          name: string
          slug: string
          description: string | null
          price: number
          stock_count: number
          image_url: string | null
          tags: string[] | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          category_id: string
          name: string
          slug: string
          description?: string | null
          price: number
          stock_count?: number
          image_url?: string | null
          tags?: string[] | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          category_id?: string
          name?: string
          slug?: string
          description?: string | null
          price?: number
          stock_count?: number
          image_url?: string | null
          tags?: string[] | null
          is_active?: boolean
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          address_id: string
          status: OrderStatus
          total_amount: number
          mpesa_checkout_request_id: string | null
          mpesa_receipt_number: string | null
          created_at: string
          paid_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          address_id: string
          status?: OrderStatus
          total_amount: number
          mpesa_checkout_request_id?: string | null
          mpesa_receipt_number?: string | null
          created_at?: string
          paid_at?: string | null
        }
        Update: {
          status?: OrderStatus
          mpesa_checkout_request_id?: string | null
          mpesa_receipt_number?: string | null
          paid_at?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
        }
        Update: never
      }
      audit_logs: {
        Row: {
          id: string
          admin_id: string
          action: string
          entity_type: string
          entity_id: string | null
          details: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          action: string
          entity_type: string
          entity_id?: string | null
          details?: Json | null
          created_at?: string
        }
        Update: never
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// ── Convenience row types ──────────────────────────────────────────────────
export type UserRow         = Database['public']['Tables']['users']['Row']
export type AddressRow      = Database['public']['Tables']['addresses']['Row']
export type CategoryRow     = Database['public']['Tables']['categories']['Row']
export type ProductRow      = Database['public']['Tables']['products']['Row']
export type OrderRow        = Database['public']['Tables']['orders']['Row']
export type OrderItemRow    = Database['public']['Tables']['order_items']['Row']
export type AuditLogRow     = Database['public']['Tables']['audit_logs']['Row']

// ── Extended / joined types ────────────────────────────────────────────────
export type ProductWithCategory = ProductRow & {
  categories: Pick<CategoryRow, 'name' | 'slug'>
}

export type OrderWithItems = OrderRow & {
  order_items: (OrderItemRow & { products: Pick<ProductRow, 'name' | 'image_url'> })[]
  addresses: AddressRow
}

// ── Cart (client-side only, not stored in DB) ──────────────────────────────
export interface CartItem {
  product: ProductRow
  quantity: number
}
