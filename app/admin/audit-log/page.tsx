import { createServiceClient } from "@/lib/supabase/server"

export default async function AuditLogPage() {
  const supabase = createServiceClient()

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, users(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(100)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-harvest-bark">Audit Log</h1>
        <p className="text-sm text-muted-foreground">Every admin action recorded automatically</p>
      </div>

      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Time</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Admin</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Action</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs?.map((log) => (
              <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString("en-KE", {
                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                  })}
                </td>
                <td className="px-4 py-3 font-medium text-harvest-bark">
                  {(log.users as any)?.full_name ?? (log.users as any)?.email ?? "Unknown"}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-harvest-green/10 text-harvest-green px-2 py-0.5 font-mono text-[10px] font-semibold">
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground max-w-xs">
                  {log.details ? (
                    <pre className="text-[10px] overflow-hidden text-ellipsis">
                      {JSON.stringify(log.details, null, 0).slice(0, 120)}
                    </pre>
                  ) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!logs || logs.length === 0) && (
          <div className="py-12 text-center text-sm text-muted-foreground">No audit log entries yet.</div>
        )}
      </div>
    </div>
  )
}
