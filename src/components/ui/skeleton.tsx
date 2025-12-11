import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-shimmer rounded-md border border-border/60 bg-gradient-to-r from-muted via-muted/60 to-muted',
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }

