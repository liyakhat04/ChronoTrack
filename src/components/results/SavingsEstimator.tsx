import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { formatCurrency } from '@/lib/utils'

type SavingsEstimatorProps = {
  baseFailures: number
  baseSavings: number
}

export function SavingsEstimator({ baseFailures, baseSavings }: SavingsEstimatorProps) {
  const [values, setValues] = useState({
    avoidedFailures: baseFailures,
    outageCost: 25000,
    plannedMaintenance: 12000,
  })

  const totals = useMemo(() => {
    const avoided = values.avoidedFailures * values.outageCost
    const scheduled = values.plannedMaintenance
    const net = avoided - scheduled + baseSavings
    return { avoided, scheduled, net }
  }, [values, baseSavings])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Savings estimator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="failures">Avoided failures</Label>
            <Input
              id="failures"
              type="number"
              min={0}
              value={values.avoidedFailures}
              onChange={(e) =>
                setValues((v) => ({ ...v, avoidedFailures: Number(e.target.value) || 0 }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="outage">Cost per outage ($)</Label>
            <Input
              id="outage"
              type="number"
              min={0}
              value={values.outageCost}
              onChange={(e) => setValues((v) => ({ ...v, outageCost: Number(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="planned">Planned maintenance ($)</Label>
            <Input
              id="planned"
              type="number"
              min={0}
              value={values.plannedMaintenance}
              onChange={(e) =>
                setValues((v) => ({ ...v, plannedMaintenance: Number(e.target.value) || 0 }))
              }
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric label="Failures avoided value" value={formatCurrency(totals.avoided)} />
          <Metric label="Scheduled spend" value={formatCurrency(totals.scheduled)} />
          <Metric label="Net savings" value={formatCurrency(totals.net)} />
        </div>
      </CardContent>
    </Card>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border/70 bg-muted/30 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  )
}

