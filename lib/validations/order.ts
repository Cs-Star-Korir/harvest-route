import { z } from 'zod'

export const addressSchema = z.object({
  label: z.string().min(1, 'Label is required').max(30),
  street: z.string().min(3, 'Street address is required').max(100),
  city: z.string().min(2, 'City is required').max(60),
  county: z.string().min(2, 'County is required').max(60),
  is_default: z.boolean().optional().default(false),
})

export const checkoutSchema = z.object({
  address_id: z.string().uuid('Select a delivery address'),
})

export const mpesaPaySchema = z.object({
  phone: z
    .string()
    .regex(/^(07|01|\+2547|\+2541)\d{8}$/, 'Enter a valid Kenyan phone number'),
  order_id: z.string().uuid(),
})

export type AddressInput = z.infer<typeof addressSchema>
export type CheckoutInput = z.infer<typeof checkoutSchema>
export type MpesaPayInput = z.infer<typeof mpesaPaySchema>
