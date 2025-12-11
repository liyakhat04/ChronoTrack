import { Link, NavLink } from 'react-router-dom'
import { ArrowUpRight, TrainFront } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '../theme-toggle'
import { Button } from '../ui/button'

type AppShellProps = {
  sidebar?: React.ReactNode
  children: React.ReactNode
}

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/predict', label: 'Predictor' },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'About' },
]

export function AppShell({ sidebar, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2 font-semibold text-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <TrainFront className="h-5 w-5" />
            </span>
            <span>ChronoTrack</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
                    isActive && 'bg-muted text-foreground'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button asChild className="hidden sm:inline-flex">
              <Link to="/predict" aria-label="Open predictor">
                Open Predictor <ArrowUpRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container grid gap-6 py-8 lg:grid-cols-[280px_1fr]">
        {sidebar && (
          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-4">{sidebar}</div>
          </aside>
        )}
        <main className={cn('min-w-0', sidebar ? '' : 'lg:col-span-2')}>{children}</main>
      </div>
    </div>
  )
}

