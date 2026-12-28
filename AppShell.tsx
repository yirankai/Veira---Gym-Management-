import type { ReactNode } from 'react'
import { VeiraLogo } from './VeiraLogo'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Button } from '@heroui/react'
import {
  Activity,
  Banknote,
  LayoutDashboard,
  LogOut,
  QrCode,
  Receipt,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react'
import { createBrowserSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import type { GymRole } from '@/lib/standing'

interface AppShellProps {
  role: GymRole
  gymName?: string
  gymSlug?: string
  userName?: string
  children: ReactNode
}

interface NavItem {
  to: string
  label: string
  icon: typeof Activity
}

function getNavItems(role: GymRole, gymSlug: string): NavItem[] {
  if (role === 'member') {
    return [
      { to: '/member', label: 'Live Pass', icon: QrCode },
      { to: '/member/scan', label: 'Scan QR', icon: UserCheck },
    ]
  }
  if (role === 'staff') {
    return [
      { to: '/staff', label: 'Live Floor', icon: Activity },
      { to: '/staff/checkin', label: 'Check-In', icon: UserCheck },
      { to: '/staff/cash', label: 'Log Cash', icon: Banknote },
      { to: `/desk/${gymSlug}/qr`, label: 'Desk QR', icon: QrCode },
    ]
  }
  return [
    { to: '/owner', label: 'Summary', icon: LayoutDashboard },
    { to: '/staff', label: 'Live Floor', icon: Activity },
    { to: '/owner/payments', label: 'Payments', icon: Receipt },
    { to: '/owner/members', label: 'Members', icon: Users },
    { to: '/owner/settings', label: 'Settings', icon: Settings },
  ]
}

export function AppShell({
  role,
  gymName = 'Iron Yard Talamban',
  gymSlug = 'iron-yard-talamban',
  userName,
  children,
}: AppShellProps) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navItems = getNavItems(role, gymSlug)

  const handleSignOut = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createBrowserSupabase()
      await supabase.auth.signOut()
    }
    navigate({ to: '/login' })
  }

  return (
    <div className="min-h-screen bg-[#0a0d12] text-[#f3f6fa]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0d12]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 ring-1 ring-emerald-500/35">
              <QrCode className="h-4.5 w-4.5 text-emerald-400" />
            </div>
            <div className="leading-tight">
              <VeiraLogo size={24} showWordmark className="text-sm text-white" />
              <div className="text-[11px] text-slate-400">
                {gymName} · <span className="capitalize text-emerald-400">{role}</span>
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to as '/'}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            {userName && (
              <span className="hidden text-xs text-slate-400 sm:inline">{userName}</span>
            )}
            <Button
              size="sm"
              variant="ghost"
              onPress={handleSignOut}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 md:pb-10">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0d121a]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to as '/'}
                className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
