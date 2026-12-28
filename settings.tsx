import { useEffect, useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Input, Label, TextField } from '@heroui/react'
import { CheckCircle2, Settings } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import {
  getGymSettingsFn,
  updateGymSettingsFn,
} from '@/features/members/members.functions'

export const Route = createFileRoute('/owner/settings')({
  component: OwnerSettingsPage,
})

function OwnerSettingsPage() {
  const qc = useQueryClient()
  const query = useQuery({
    queryKey: ['gym-settings'],
    queryFn: () => getGymSettingsFn(),
  })

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [graceDays, setGraceDays] = useState('3')
  const [floorExpiryMinutes, setFloorExpiryMinutes] = useState('150')
  const [defaultMonthlyPhp, setDefaultMonthlyPhp] = useState('650')
  const [gcashAccountName, setGcashAccountName] = useState('')
  const [gcashNumber, setGcashNumber] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const s = query.data
    if (!s) return
    setName(s.name)
    setAddress(s.address)
    setGraceDays(String(s.graceDays))
    setFloorExpiryMinutes(String(s.floorExpiryMinutes))
    setDefaultMonthlyPhp(String(s.defaultMonthlyPhp))
    setGcashAccountName(s.gcashAccountName || '')
    setGcashNumber(s.gcashNumber || '')
  }, [query.data])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await updateGymSettingsFn({
        data: {
          name,
          address,
          graceDays: Number(graceDays),
          floorExpiryMinutes: Number(floorExpiryMinutes),
          defaultMonthlyPhp: Number(defaultMonthlyPhp),
          gcashAccountName: gcashAccountName || null,
          gcashNumber: gcashNumber || null,
        },
      })
      setSaved(true)
      void qc.invalidateQueries({ queryKey: ['gym-settings'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell role="owner" gymName={query.data?.name} gymSlug={query.data?.slug}>
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Settings className="h-5 w-5 text-emerald-400" />
            Gym Settings
          </h1>
          <p className="text-xs text-slate-400">
            Configure grace window, rolling floor expiry, default PHP rate, and GCash ping details.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-white/10 bg-[#121720] p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField name="name" value={name} onChange={setName}>
              <Label className="text-xs text-slate-300">Gym Name</Label>
              <Input className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white" />
            </TextField>
            <TextField name="address" value={address} onChange={setAddress}>
              <Label className="text-xs text-slate-300">Address</Label>
              <Input className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white" />
            </TextField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <TextField name="graceDays" value={graceDays} onChange={setGraceDays}>
              <Label className="text-xs text-slate-300">Grace Days (0–14)</Label>
              <Input
                type="number"
                min="0"
                max="14"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white"
              />
            </TextField>
            <TextField
              name="floorExpiryMinutes"
              value={floorExpiryMinutes}
              onChange={setFloorExpiryMinutes}
            >
              <Label className="text-xs text-slate-300">Floor Expiry (min)</Label>
              <Input
                type="number"
                min="30"
                max="480"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white"
              />
            </TextField>
            <TextField
              name="defaultMonthlyPhp"
              value={defaultMonthlyPhp}
              onChange={setDefaultMonthlyPhp}
            >
              <Label className="text-xs text-slate-300">Default Rate (PHP)</Label>
              <Input
                type="number"
                min="1"
                step="0.01"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white"
              />
            </TextField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              name="gcashAccountName"
              value={gcashAccountName}
              onChange={setGcashAccountName}
            >
              <Label className="text-xs text-slate-300">GCash Account Name</Label>
              <Input className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 text-sm text-white" />
            </TextField>
            <TextField name="gcashNumber" value={gcashNumber} onChange={setGcashNumber}>
              <Label className="text-xs text-slate-300">GCash Mobile Number</Label>
              <Input
                placeholder="0917 555 0148"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0b1017] px-3 py-2 font-mono text-sm text-white"
              />
            </TextField>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Gym settings saved.
            </div>
          )}

          <Button type="submit" variant="primary" isPending={saving}>
            Save Settings
          </Button>
        </form>
      </div>
    </AppShell>
  )
}
