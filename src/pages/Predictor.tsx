import { useEffect, useMemo, useState } from 'react'
import { useForm, type Resolver, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarIcon, RefreshCcw } from 'lucide-react'
import { z } from 'zod'
import Papa from 'papaparse'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import { predict } from '@/lib/mockApi'
import type { HistoryItem, PredictionRequest } from '@/types'
import { AppShell } from '@/components/layout/AppShell'
import { LocationPicker } from '@/components/predictor/LocationPicker'
import { Uploader, type DisplayFile } from '@/components/upload/Uploader'
import { DataPreview } from '@/components/data/DataPreview'
import { RiskBadge } from '@/components/common/RiskBadge'
import { ConfidenceProgress } from '@/components/common/ConfidenceProgress'
import { TrendChart } from '@/components/charts/TrendChart'
import { PlanTable } from '@/components/results/PlanTable'
import { SavingsEstimator } from '@/components/results/SavingsEstimator'
import { ImageReview } from '@/components/results/ImageReview'
import { ExportButtons } from '@/components/results/ExportButtons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Skeleton } from '@/components/ui/skeleton'
import { useHistoryStore } from '@/store/useHistoryStore'
import { loadFromStorage, saveToStorage } from '@/lib/storage'

const predictorSchema = z.object({
  material: z.string().min(2, 'Choose a material'),
  lastReplacedAt: z
    .coerce.date()
    .refine((val) => !Number.isNaN(val.getTime()), { message: 'Select last replacement date' }),
  usageClass: z.enum(['freight', 'passenger', 'mixed']),
  axleLoad: z.number().min(5).max(60),
  maxSpeed: z.number().min(20).max(400),
  humidity: z.enum(['low', 'medium', 'high']),
  corrosionIndex: z.enum(['low', 'medium', 'high']),
  locationName: z.string().optional(),
  locationLat: z.number().optional(),
  locationLng: z.number().optional(),
})

type PredictorForm = z.infer<typeof predictorSchema>

const storedDefaults = loadFromStorage<Partial<PredictorForm>>('chronotrack-form', {})

/**
 * Safely coerce persisted values back into a union.
 * Accepts unknown for value to avoid TS inference traps when passing literals.
 */
const sanitizeEnum = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T => (allowed.includes(value as T) ? (value as T) : fallback)

const defaultValues: PredictorForm = {
  material: (storedDefaults.material && String(storedDefaults.material)) || 'UIC60 steel',
  lastReplacedAt: storedDefaults.lastReplacedAt
    ? new Date(storedDefaults.lastReplacedAt as unknown as string)
    : new Date(),
  usageClass: sanitizeEnum(storedDefaults.usageClass, ['freight', 'passenger', 'mixed'] as const, 'mixed'),
  axleLoad: Number(storedDefaults.axleLoad) || 24,
  maxSpeed: Number(storedDefaults.maxSpeed) || 120,
  humidity: sanitizeEnum(storedDefaults.humidity, ['low', 'medium', 'high'] as const, 'medium'),
  corrosionIndex: sanitizeEnum(
    storedDefaults.corrosionIndex,
    ['low', 'medium', 'high'] as const,
    'medium'
  ),
  locationName: (storedDefaults.locationName && String(storedDefaults.locationName)) || '',
  locationLat:
    typeof storedDefaults.locationLat === 'number' && !Number.isNaN(storedDefaults.locationLat)
      ? storedDefaults.locationLat
      : undefined,
  locationLng:
    typeof storedDefaults.locationLng === 'number' && !Number.isNaN(storedDefaults.locationLng)
      ? storedDefaults.locationLng
      : undefined,
}

export default function Predictor() {
  const formId = 'predictor-form'
  const [datasetPreview, setDatasetPreview] = useState<Array<Record<string, string | number>>>([])
  const [datasetFiles, setDatasetFiles] = useState<DisplayFile[]>([])
  const [datasetRows, setDatasetRows] = useState(0)
  const [imageFiles, setImageFiles] = useState<DisplayFile[]>([])
  const [imageData, setImageData] = useState<string[]>([])
  const [result, setResult] = useState<HistoryItem | null>(null)
  const [loading, setLoading] = useState(false)
  const [showMap, setShowMap] = useState(false)

  const historyStore = useHistoryStore()

  const resolver = zodResolver(predictorSchema) as Resolver<PredictorForm>
  const form = useForm<PredictorForm>({
    resolver,
    defaultValues,
    mode: 'onChange',
  })

  useEffect(() => {
    const subscription = form.watch((value) => saveToStorage('chronotrack-form', value))
    return () => subscription.unsubscribe()
  }, [form])

  // Normalize any bad enum values coming from storage or URL prefill
  useEffect(() => {
    const u = form.getValues()
    if (!['freight','passenger','mixed'].includes(u.usageClass as unknown as string)) {
      form.setValue('usageClass','mixed',{ shouldValidate: true })
    }
    if (!['low','medium','high'].includes(u.humidity as unknown as string)) {
      form.setValue('humidity','medium',{ shouldValidate: true })
    }
    if (!['low','medium','high'].includes(u.corrosionIndex as unknown as string)) {
      form.setValue('corrosionIndex','medium',{ shouldValidate: true })
    }
  }, [form])

  const onSubmit: SubmitHandler<PredictorForm> = async (values) => {
    if (!datasetPreview.length) {
      toast.error('Please upload a weather dataset (CSV or JSON).')
      return
    }
    setLoading(true)
    try {
      const payload: PredictionRequest = {
        material: values.material,
        lastReplacedAt: values.lastReplacedAt.toISOString(),
        usage: {
          axleLoad: values.axleLoad,
          maxSpeed: values.maxSpeed,
          class: values.usageClass,
        },
        env: {
          humidity: values.humidity,
          corrosionIndex: values.corrosionIndex,
        },
        location:
          values.locationLat && values.locationLng
            ? {
                lat: values.locationLat,
                lng: values.locationLng,
                name: values.locationName,
              }
            : values.locationName
            ? { lat: 0, lng: 0, name: values.locationName }
            : undefined,
        weatherPreview: datasetPreview,
        images: imageData,
      }

      const entry = await predict(payload)
      setResult(entry)
      historyStore.add(entry)
      toast.success('Prediction complete')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDatasetDrop = (files: File[]) => {
    const file = files[0]
    if (!file) return

    const nameLower = file.name.toLowerCase()
    const isCsv = file.type === 'text/csv' || nameLower.endsWith('.csv')
    const isJson = file.type === 'application/json' || nameLower.endsWith('.json')

    if (!isCsv && !isJson) {
      toast.error('Upload a CSV or JSON file')
      return
    }

    if (isCsv) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const data = (results.data as Array<Record<string, string | number>>).filter(Boolean)
          const rows = data.slice(0, 50)
          setDatasetPreview(rows)
          setDatasetRows(data.length)
          setDatasetFiles([{ name: file.name, size: file.size }])
          toast.success(`Loaded ${rows.length} preview rows`)
        },
        error: () => toast.error('Could not parse CSV'),
      })
    } else {
      file.text().then((text) => {
        try {
          const parsed = JSON.parse(text)
          const array = (Array.isArray(parsed) ? parsed : [parsed]) as unknown[]
          const objects = array.filter((x): x is Record<string, string | number> =>
            typeof x === 'object' && x !== null
          )
          const rows = objects.slice(0, 50)
          setDatasetPreview(rows)
          setDatasetRows(objects.length)
          setDatasetFiles([{ name: file.name, size: file.size }])
          toast.success(`Loaded ${rows.length} preview rows`)
        } catch {
          toast.error('Could not parse JSON')
        }
      })
    }
  }

  const handleImagesDrop = (files: File[]) => {
    const remaining = Math.max(0, 5 - imageFiles.length)
    const limited = files.slice(0, remaining)
    if (!limited.length) return

    limited.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        setImageData((prev) => [...prev, reader.result as string])
        setImageFiles((prev) => [
          ...prev,
          { name: file.name, size: file.size, preview: reader.result as string },
        ])
      }
      reader.readAsDataURL(file)
    })
  }

  const resetAll = () => {
    form.reset(defaultValues)
    setDatasetPreview([])
    setDatasetRows(0)
    setDatasetFiles([])
    setImageData([])
    setImageFiles([])
    setResult(null)
  }

  const sidebar = (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Upload weather data and 1–5 track images.</p>
          <p>Set track class, loads, and environment.</p>
          <p>Select location via text or optional map.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <ul className="space-y-2 list-disc pl-4">
            <li>Use recent weather windows (90–180 days).</li>
            <li>Prefer daylight, close-up rail head imagery.</li>
            <li>High humidity/corrosion amplifies risk bands.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )

  const summaryCards = useMemo(() => {
    if (!result) return null
    const years = Math.floor(result.lifespanMonths / 12)
    const months = result.lifespanMonths % 12
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Remaining lifespan</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-3xl font-semibold">
              {years}y {months}m
            </div>
            <RiskBadge risk={result.risk} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Health score</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-3xl font-semibold">{result.healthScore}/100</div>
            <ConfidenceProgress value={result.confidence} />
          </CardContent>
        </Card>
      </div>
    )
  }, [result])

  return (
    <AppShell sidebar={sidebar}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-primary">Predictor</p>
          <h1 className="text-3xl font-bold">ChronoTrack</h1>
          <p className="text-muted-foreground">
            Upload weather, track images, and usage to simulate remaining lifespan.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetAll} aria-label="Reset inputs and results">
            <RefreshCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={!form.formState.isValid || loading}
            aria-label="Run prediction"
          >
            Run Prediction
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Form {...form}>
              <form id={formId} className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="material"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Material type</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. UIC60 steel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastReplacedAt"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Last replacement date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className="w-full justify-between text-left font-normal"
                                type="button"
                              >
                                {field.value ? formatDate(field.value) : 'Pick a date'}
                                <CalendarIcon className="h-4 w-4 opacity-60" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent align="start" className="p-2">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => field.onChange(date ?? new Date())}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="usageClass"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Track class & usage</FormLabel>
                        <Select
                          onValueChange={(v) =>
                            form.setValue('usageClass', v as any, {
                              shouldDirty: true,
                              shouldTouch: true,
                              shouldValidate: true,
                            })
                          }
                          value={(field.value as string) || 'mixed'}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select class" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="freight">Freight</SelectItem>
                            <SelectItem value="passenger">Passenger</SelectItem>
                            <SelectItem value="mixed">Mixed</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="axleLoad"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Daily axle load (tons)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={5}
                              max={60}
                              value={field.value ?? 0}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxSpeed"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max speed (km/h)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={20}
                              max={400}
                              value={field.value ?? 0}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="humidity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Humidity</FormLabel>
                        <Select
                          onValueChange={(v) =>
                            form.setValue('humidity', v as any, {
                              shouldDirty: true,
                              shouldTouch: true,
                              shouldValidate: true,
                            })
                          }
                          value={(field.value as string) || 'medium'}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select humidity" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="corrosionIndex"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Corrosion index</FormLabel>
                        <Select
                          onValueChange={(v) =>
                            form.setValue('corrosionIndex', v as any, {
                              shouldDirty: true,
                              shouldTouch: true,
                              shouldValidate: true,
                            })
                          }
                          value={(field.value as string) || 'medium'}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select corrosion" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="locationName"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Location (city/geo)</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional, e.g. Hyderabad yard" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>

            <div className="grid gap-4">
              <Uploader
                title="Weather dataset (CSV/JSON)"
                description={datasetRows ? `${datasetRows} rows detected` : 'Attach recent weather series'}
                accept={{
                  'text/csv': ['.csv'],
                  'application/json': ['.json'],
                }}
                files={datasetFiles}
                onDrop={handleDatasetDrop}
                maxFiles={1}
              />

              <Uploader
                title="Track images (1–5)"
                description="Upload close-ups of rail surface"
                accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
                files={imageFiles}
                onDrop={handleImagesDrop}
                onRemove={(idx) => {
                  setImageFiles((prev) => prev.filter((_, i) => i !== idx))
                  setImageData((prev) => prev.filter((_, i) => i !== idx))
                }}
                multiple
                maxFiles={5}
              />
            </div>

            <div className="space-y-3 rounded-lg border border-border/70 p-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="toggle-map">Location picker</Label>
                <Button id="toggle-map" size="sm" variant="outline" onClick={() => setShowMap((v) => !v)}>
                  {showMap ? 'Hide map' : 'Open map'}
                </Button>
              </div>
              {showMap && (
                <LocationPicker
                  value={
                    form.getValues('locationLat') && form.getValues('locationLng')
                      ? { lat: form.getValues('locationLat')!, lng: form.getValues('locationLng')! }
                      : undefined
                  }
                  onChange={(loc) => {
                    form.setValue('locationLat', Number(loc.lat.toFixed(4)))
                    form.setValue('locationLng', Number(loc.lng.toFixed(4)))
                  }}
                />
              )}
              {form.getValues('locationLat') && form.getValues('locationLng') && (
                <p className="text-xs text-muted-foreground">
                  Stored lat/lng: {form.getValues('locationLat')}, {form.getValues('locationLng')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div id="results-panel" className="space-y-4">
          {loading && (
            <div className="grid gap-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-72 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          )}

          {!loading && result && (
            <>
              {summaryCards}
              <TrendChart data={result.trend} />
              <PlanTable rows={result.plan} />
              <SavingsEstimator
                baseFailures={result.savings.failuresAvoided}
                baseSavings={result.savings.estimatedSavings}
              />
              <ImageReview images={imageData} />
              <ExportButtons plan={result.plan} targetId="results-panel" />
            </>
          )}

          {!loading && !result && (
            <Card className="h-full min-h-[320px]">
              <CardContent className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                <p className="text-lg font-semibold text-foreground">Run a prediction to see results</p>
                <p>Summary, trends, plan, and exports will appear here.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {datasetPreview.length > 0 && <DataPreview rows={datasetPreview} />}
    </AppShell>
  )
}
