import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@heroui/react'
import {
  Activity,
  AlertTriangle,
  Receipt,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { getOwnerSummaryFn } from '@/features/members/members.functions'
import { formatManilaTime, formatPhp } from '@/lib/standing'

const AUDIT_LABELS: Record<string, string> = {
  'checkin.qr': 'QR check-in',
  'checkin.staff_manual': 'Checked in',
  'checkin.offline_sync': 'Synced check-in',
  'checkin.staff_removed': 'Removed from floor',
  'ping.sent': 'Ping sent',
  'payment.submitted': 'Payment submitted',
  'payment.cash_logged': 'Cash logged',
  'payment.verified': 'Payment verified',
  'payment.rejected': 'Payment rejected',
  'member.updated': 'Member updated',
  'device.reset_approved': 'Device reset approved',
  'gym.settings_updated': 'Settings updated',
}

const TARGET_LABELS: Record<string, string> = {
  gym_memberships: 'Member',
  payment_records: 'Payment',
  floor_checkins: 'Floor visit',
  gyms: 'Gym',
  profiles: 'Account',
}

function formatAuditAction(action: string): string {
  if (AUDIT_LABELS[action]) return AUDIT_LABELS[action]
  return action
    .replace(/[._]/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
}

function formatAuditTarget(targetType: string | null | undefined): string {
  if (!targetType) return ''
  return TARGET_LABELS[targetType] ?? targetType.replace(/_/g, ' ')
}

export const Route = createFileRoute('/owner/')({
  component: OwnerSummaryPage,
})

function OwnerSummaryPage() {
  const query = useQuery({
    queryKey: ['owner-summary'],
    queryFn: () => getOwnerSummaryFn(),
    refetchInterval: 30_000,
  })

  const d = query.data

  return (
    <AppShell role="owner" gymName={d?.gymName} gymSlug={d?.gymSlug}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Nightly Reconciliation</h1>
            <p className="text-xs text-slate-400">
              {d?.dateManila ? `Asia/Manila date: ${d.dateManila}` : 'Owner overview & audit trail'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/owner/payments">
              <Button size="sm" variant="primary">
                <Receipt className="mr-1.5 h-3.5 w-3.5" />
                Verify Queue ({d?.pendingCount ?? 0})
              </Button>
            </Link>
            <Link to="/staff">
              <Button size="sm" variant="secondary">
                <Activity className="mr-1.5 h-3.5 w-3.5" />
                Live Floor
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#121720] p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Visits Today</span>
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-white">
              {d?.totalCheckinsToday ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-5">
            <div className="flex items-center justify-between text-xs text-red-300">
              <span>Overdue Visits Today</span>
              <AlertTriangle className="h-4 w-4" />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-white">
              {d?.overdueVisitsToday ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/[0.06] p-5">
            <div className="flex items-center justify-between text-xs text-blue-300">
              <span>Pending Cash / GCash</span>
              <Receipt className="h-4 w-4" />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-white">
              {formatPhp(d?.pendingTotalPhp ?? 0)}
            </p>
            <p className="mt-1 text-[11px] text-blue-200/80">
              {d?.pendingCount ?? 0} item(s) awaiting check
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5">
            <div className="flex items-center justify-between text-xs text-amber-300">
              <span>Device Resets</span>
              <Smartphone className="h-4 w-4" />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-white">
              {d?.deviceResetRequests ?? 0}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121720] p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Recent Owner Audit Events</h2>
          </div>

          {d?.auditLogs && d.auditLogs.length > 0 ? (
            <div className="divide-y divide-white/5">
              {d.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-medium text-white">{formatAuditAction(log.action)}</span>
                    {log.target_type ? (
                      <span className="ml-2 text-slate-400">
                        {formatAuditTarget(log.target_type)}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-slate-500 tabular-nums">
                    {formatManilaTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {query.isError
                ? 'Sign in as Owner with Supabase configured to view audit logs.'
                : 'No audit events recorded yet.'}
            </p>
          )}
        </div>
      </div>
    </AppShell>
  )
}
