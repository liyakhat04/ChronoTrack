import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon, Download, Eye, Trash } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { useHistoryStore } from '@/store/useHistoryStore'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/utils'
import type { DateRange } from 'react-day-picker'

export default function History() {
  const items = useHistoryStore((s) => s.items)
  const fetchHistory = useHistoryStore((s) => s.fetch)
  const remove = useHistoryStore((s) => s.remove)
  const [riskFilter, setRiskFilter] = useState<'all' | 'Low' | 'Medium' | 'High'>('all')
  const [range, setRange] = useState<DateRange | undefined>()

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesRisk = riskFilter === 'all' ? true : item.risk === riskFilter
      const created = new Date(item.createdAt)
      const afterFrom = range?.from ? created >= range.from : true
      const beforeTo = range?.to ? created <= range.to : true
      return matchesRisk && afterFrom && beforeTo
    })
  }, [items, riskFilter, range])

  const exportEntry = (id: string) => {
    const entry = items.find((i) => i.id === id)
    if (!entry) return
    const blob = new Blob([JSON.stringify(entry, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `chronotrack-${id}.json`)
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm uppercase tracking-wide text-primary">History</p>
          <h1 className="text-3xl font-bold">Past prediction runs</h1>
          <p className="text-muted-foreground">
            Stored locally for demo purposes. Filter by risk or time window.
          </p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Filters</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Tabs value={riskFilter} onValueChange={(val) => setRiskFilter(val as typeof riskFilter)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="Low">Low</TabsTrigger>
                <TabsTrigger value="Medium">Medium</TabsTrigger>
                <TabsTrigger value="High">High</TabsTrigger>
              </TabsList>
            </Tabs>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  {range?.from ? (
                    <>
                      {format(range.from, 'MMM d')} – {range?.to ? format(range.to, 'MMM d') : '...'}
                    </>
                  ) : (
                    'Date range'
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-2" align="start">
                <Calendar
                  mode="range"
                  selected={range}
                  onSelect={(value) => setRange(value ?? undefined)}
                  numberOfMonths={2}
                />
                <Button
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={() => setRange(undefined)}
                  aria-label="Clear date filter"
                >
                  Clear
                </Button>
              </PopoverContent>
            </Popover>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Lifespan</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{format(new Date(item.createdAt), 'PPpp')}</TableCell>
                    <TableCell className="font-semibold">{item.material}</TableCell>
                    <TableCell>{item.location ?? '—'}</TableCell>
                    <TableCell>
                      <Badge variant={item.risk === 'High' ? 'danger' : item.risk === 'Medium' ? 'warning' : 'success'}>
                        {item.risk}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {(item.lifespanMonths / 12).toFixed(1)} yrs · {item.healthScore}/100
                    </TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          toast.info(
                            `Health ${item.healthScore}/100 · Savings ${formatCurrency(item.savings.estimatedSavings)}`
                          )
                        }
                        aria-label="View summary"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => exportEntry(item.id)} aria-label="Export entry">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => remove(item.id)}
                        aria-label="Delete entry"
                      >
                        <Trash className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!filtered.length && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      No runs yet. Execute a prediction to populate history.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}

