import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Modal } from '@heroui/react'
import {
  Activity,
  Banknote,
  Bell,
  Box,
  List,
  QrCode,
  RefreshCw,
  UserCheck,
  UserMinus,
} from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { LivePassBadge } from '@/components/LivePassBadge'
import { FloorMap3D } from '@/components/three/FloorMap3D'
import { FloorMemberCard } from '@/features/floor/FloorMemberCard'
import {
  getLiveFloorFn,
  pingMemberFn,
  type LiveFloorMember,
} from '@/features/floor/floor.functions'
import { extendOrCheckoutFn } from '@/features/checkin/checkin.functions'
import { formatManilaTime, formatPhp } from '@/lib/standing'

export const Route = createFileRoute('/staff/')({
  component: StaffLiveFloorPage,
})

const VIEW_PREF_KEY = 'floorcheck_floor_view_v1'

function StaffLiveFloorPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('2d')
  const [selected, setSelected] = useState<LiveFloorMember | null>(null)
  const [pingingId, setPingingId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_PREF_KEY)
      if (saved === '3d' || saved === '2d') setViewMode(saved)
    } catch {
      // ignore
    }
  }, [])

  const setPersistedView = (mode: '3d' | '2d') => {
    setViewMode(mode)
    try {
      window.localStorage.setItem(VIEW_PREF_KEY, mode)
    } catch {
      // ignore
    }
  }

  const floorQuery = useQuery({
    queryKey: ['live-floor'],
    queryFn: () => getLiveFloorFn(),
    refetchInterval: 20_000,
  })

  const members = floorQuery.data?.floor ?? []
  const counts = {
    overdue: members.filter((m) => m.standing === 'overdue').length,
    grace: members.filter((m) => m.standing === 'grace').length,
    pending: members.filter((m) => m.standing === 'pending_verification').length,
    paid: members.filter((m) => m.standing === 'paid').length,
  }

  const handlePing = async (member: LiveFloorMember) => {
    setPingingId(member.checkin_id)
    setError(null)
    setNotice(null)
    try {
      await pingMemberFn({ data: { checkinId: member.checkin_id } })
      setNotice(`Sent polite GCash reminder to ${member.nickname || member.full_name}.`)
      setSelected(null)
      void qc.invalidateQueries({ queryKey: ['live-floor'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send ping.')
    } finally {
      setPingingId(null)
    }
  }

  const handleRemove = async (member: LiveFloorMember) => {
    setError(null)
    setNotice(null)
    try {
      await extendOrCheckoutFn({
        data: { checkinId: member.checkin_id, action: 'checkout' },
      })
      setNotice(`Removed ${member.nickname || member.full_name} from the live floor.`)
      setSelected(null)
      void qc.invalidateQueries({ queryKey: ['live-floor'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove member.')
    }
  }

  const handleLogCash = (member: LiveFloorMember) => {
    setSelected(null)
    navigate({
      to: '/staff/cash',
      search: { membershipId: member.membership_id },
    })
  }

  return (
    <AppShell
      role="staff"
      gymName={floorQuery.data?.gymName}
      gymSlug={floorQuery.data?.gymSlug}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-400" />
              Live Floor Board
            </h1>
            <p className="text-xs text-slate-400">
              Only active, non-expired visits right now. Sorted Overdue → Grace → Pending → Paid.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/10 bg-[#121720] p-1">
              <button
                type="button"
                onClick={() => setPersistedView('2d')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === '2d'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                2D List
              </button>
              <button
                type="button"
                onClick={() => setPersistedView('3d')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === '3d'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                3D Floor
              </button>
            </div>

            <Link to="/staff/checkin">
              <Button size="sm" variant="secondary">
                <UserCheck className="mr-1.5 h-3.5 w-3.5" />
                Manual In
              </Button>
            </Link>

            <Link
              to="/desk/$gymSlug/qr"
              params={{ gymSlug: floorQuery.data?.gymSlug || 'iron-yard-talamban' }}
            >
              <Button size="sm" variant="primary">
                <QrCode className="mr-1.5 h-3.5 w-3.5" />
                Desk QR
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary pills */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3">
            <p className="text-[11px] font-medium text-red-300">Overdue</p>
            <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">{counts.overdue}</p>
          </div>
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3">
            <p className="text-[11px] font-medium text-amber-300">Grace</p>
            <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">{counts.grace}</p>
          </div>
          <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.06] px-4 py-3">
            <p className="text-[11px] font-medium text-blue-300">Pending Proof</p>
            <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">{counts.pending}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3">
            <p className="text-[11px] font-medium text-emerald-300">Paid Inside</p>
            <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">{counts.paid}</p>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {viewMode === '3d' && (
          <FloorMap3D
            members={members}
            selectedCheckinId={selected?.checkin_id}
            onSelectMember={(m) => setSelected(m)}
            onFallback={() => setPersistedView('2d')}
          />
        )}

        {floorQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#121720] p-12 text-xs text-slate-400">
            <RefreshCw className="h-4 w-4 animate-spin" />
            Loading live floor...
          </div>
        ) : members.length > 0 ? (
          <div className="space-y-3">
            {members.map((member) => (
              <FloorMemberCard
                key={member.checkin_id}
                member={member}
                isPinging={pingingId === member.checkin_id}
                onPing={handlePing}
                onLogCash={handleLogCash}
                onRemove={handleRemove}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#121720] p-10 text-center text-xs text-slate-400">
            {floorQuery.isError
              ? 'Sign in as Staff or Owner with Supabase configured to load the live floor.'
              : 'Nobody is currently checked in on the floor.'}
          </div>
        )}
      </div>

      {/* Member detail / action drawer modal (opened from 3D beacon tap) */}
      <Modal.Backdrop
        isOpen={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <Modal.Container>
          {selected && (
            <Modal.Dialog className="max-w-md border border-white/10 bg-[#121720] text-[#f3f6fa]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <div className="space-y-1">
                  <Modal.Heading className="text-lg font-semibold">
                    {selected.full_name}
                  </Modal.Heading>
                  <div className="flex items-center gap-2">
                    <LivePassBadge
                      standing={selected.standing}
                      daysPastDue={selected.days_past_due}
                    />
                    <span className="font-mono text-xs text-slate-400">
                      {selected.member_code}
                    </span>
                  </div>
                </div>
              </Modal.Header>
              <Modal.Body className="space-y-2 text-xs text-slate-300">
                <p>Plan: {selected.plan_name} · {formatPhp(selected.monthly_amount_php)}/mo</p>
                <p>
                  Checked in {formatManilaTime(selected.checked_in_at)} · Auto-expires{' '}
                  {formatManilaTime(selected.expires_at)}
                </p>
                <p>
                  Paid through: {selected.paid_through_date || 'Never paid (Unpaid)'}
                </p>
              </Modal.Body>
              <Modal.Footer className="flex flex-wrap justify-end gap-2">
                {(selected.standing === 'overdue' || selected.standing === 'grace') && (
                  <Button
                    size="sm"
                    variant="primary"
                    isDisabled={selected.ping_sent_this_visit}
                    isPending={pingingId === selected.checkin_id}
                    onPress={() => void handlePing(selected)}
                  >
                    <Bell className="mr-1.5 h-3.5 w-3.5" />
                    {selected.ping_sent_this_visit ? 'Already Pinged' : 'Ping to Pay'}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => handleLogCash(selected)}
                >
                  <Banknote className="mr-1.5 h-3.5 w-3.5" />
                  Log Cash
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => void handleRemove(selected)}
                >
                  <UserMinus className="mr-1.5 h-3.5 w-3.5" />
                  Remove
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          )}
        </Modal.Container>
      </Modal.Backdrop>
    </AppShell>
  )
}
