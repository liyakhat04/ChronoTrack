import { Progress } from '../ui/progress'

type ConfidenceProgressProps = {
  value: number
}

export function ConfidenceProgress({ value }: ConfidenceProgressProps) {
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Model confidence</span>
        <span>{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  )
}

