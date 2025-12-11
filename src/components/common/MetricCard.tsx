import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

type MetricCardProps = {
  title: string
  value: string
  description?: string
  children?: React.ReactNode
  className?: string
}

export function MetricCard({ title, value, description, children, className }: MetricCardProps) {
  return (
    <Card className={cn('h-full', className)}>
      <CardHeader className="pb-4">
        <CardTitle className="text-base text-muted-foreground">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="text-2xl font-semibold">{value}</div>
        {children}
      </CardContent>
    </Card>
  )
}

