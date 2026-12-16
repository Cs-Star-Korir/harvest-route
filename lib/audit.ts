import { createServiceClient } from '@/lib/supabase/server'
import type { Json } from '@/types/database'

/**
 * Records every admin mutation in audit_logs.
 * Always called server-side — never from browser code.
 */
export async function logAdminAction({
  adminId,
  action,
  entityType,
  entityId,
  details,
}: {
  adminId: string
  action: string
  entityType: string
  entityId?: string | null
  details?: Json
}) {
  const supabase = createServiceClient()

  const { error } = await supabase.from('audit_logs').insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    details: details ?? null,
  })

  // Log silently — never throw on audit failure (don't block the main operation)
  if (error) {
    console.error('[audit] Failed to write audit log:', error.message)
  }
}
