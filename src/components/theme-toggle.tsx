import { Moon, Sun, Laptop } from 'lucide-react'
import { Button } from './ui/button'
import { useTheme } from './theme-provider'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Theme toggle">
      <Button
        variant={theme === 'light' ? 'default' : 'ghost'}
        size="icon"
        aria-label="Light theme"
        onClick={() => setTheme('light')}
      >
        <Sun className="h-4 w-4" />
      </Button>
      <Button
        variant={theme === 'dark' ? 'default' : 'ghost'}
        size="icon"
        aria-label="Dark theme"
        onClick={() => setTheme('dark')}
      >
        <Moon className="h-4 w-4" />
      </Button>
      <Button
        variant={theme === 'system' ? 'default' : 'ghost'}
        size="icon"
        aria-label="System theme"
        onClick={() => setTheme('system')}
      >
        <Laptop className="h-4 w-4" />
      </Button>
    </div>
  )
}

