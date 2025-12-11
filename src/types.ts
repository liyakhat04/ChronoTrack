export type UsageClass = 'freight' | 'passenger' | 'mixed'
export type HumidityLevel = 'low' | 'medium' | 'high'
export type CorrosionLevel = 'low' | 'medium' | 'high'

export type PredictionRequest = {
  material: string
  lastReplacedAt: string
  usage: { axleLoad: number; maxSpeed: number; class: UsageClass }
  env: { humidity: HumidityLevel; corrosionIndex: CorrosionLevel }
  location?: { lat: number; lng: number; name?: string }
  weatherPreview: Array<Record<string, string | number>>
  images: string[]
}

export type TrendPoint = { month: string; health: number }

export type MaintenanceAction = {
  action: string
  due: string
  priority: 'Low' | 'Medium' | 'High'
  cost: number
}

export type PredictionResponse = {
  lifespanMonths: number
  healthScore: number
  risk: 'Low' | 'Medium' | 'High'
  confidence: number
  trend: TrendPoint[]
  plan: MaintenanceAction[]
  savings: { failuresAvoided: number; estimatedSavings: number }
}

export type HistoryItem = PredictionResponse & {
  id: string
  createdAt: string
  material: string
  location?: string
}

