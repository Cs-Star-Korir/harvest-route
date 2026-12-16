/**
 * M-Pesa Daraja API helpers — server-side only.
 * Credentials are read from environment variables; never hard-coded.
 */

const DARAJA_BASE_URL = 'https://sandbox.safaricom.co.ke'

/** Returns a base64-encoded OAuth token from Daraja */
async function getAccessToken(): Promise<string> {
  const credentials = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString('base64')

  const res = await fetch(
    `${DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: 'GET',
      headers: { Authorization: `Basic ${credentials}` },
      cache: 'no-store',
    }
  )

  if (!res.ok) {
    throw new Error(`Daraja OAuth failed: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  return data.access_token as string
}

/** Generates the base64 password for STK Push */
function generatePassword(timestamp: string): string {
  const shortcode = process.env.MPESA_SHORTCODE!
  const passkey = process.env.MPESA_PASSKEY!
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64')
}

/** Formats current time as YYYYMMDDHHmmss */
function getTimestamp(): string {
  return new Date()
    .toISOString()
    .replace(/[-T:.Z]/g, '')
    .slice(0, 14)
}

export interface StkPushParams {
  phone: string      // Format: 2547XXXXXXXX
  amount: number     // KES, integer
  orderId: string    // Used as AccountReference
}

export interface StkPushResult {
  CheckoutRequestID: string
  ResponseCode: string
  ResponseDescription: string
  CustomerMessage: string
}

/** Initiates an STK Push and returns the CheckoutRequestID */
export async function initiateStkPush(params: StkPushParams): Promise<StkPushResult> {
  const accessToken = await getAccessToken()
  const timestamp = getTimestamp()
  const password = generatePassword(timestamp)

  const body = {
    BusinessShortCode: process.env.MPESA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(params.amount),
    PartyA: params.phone,
    PartyB: process.env.MPESA_SHORTCODE,
    PhoneNumber: params.phone,
    CallBackURL: process.env.MPESA_CALLBACK_URL,
    AccountReference: `HR-${params.orderId.slice(0, 8).toUpperCase()}`,
    TransactionDesc: 'Harvest Route Order Payment',
  }

  const res = await fetch(`${DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`STK Push failed: ${res.status} — ${err}`)
  }

  return res.json()
}

/** Type for the Daraja callback body */
export interface DarajaCallback {
  Body: {
    stkCallback: {
      MerchantRequestID: string
      CheckoutRequestID: string
      ResultCode: number
      ResultDesc: string
      CallbackMetadata?: {
        Item: Array<{ Name: string; Value?: string | number }>
      }
    }
  }
}

/** Extracts the M-Pesa receipt number from a successful callback */
export function extractReceiptNumber(callback: DarajaCallback): string | null {
  const items = callback.Body.stkCallback.CallbackMetadata?.Item ?? []
  const item = items.find((i) => i.Name === 'MpesaReceiptNumber')
  return item?.Value ? String(item.Value) : null
}
