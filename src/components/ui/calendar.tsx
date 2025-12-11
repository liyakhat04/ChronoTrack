import { useState, useEffect } from 'react'
import { DayPicker, type DayPickerProps } from 'react-day-picker'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export type CalendarProps = DayPickerProps

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [month, setMonth] = useState<Date>(props.defaultMonth ?? new Date())

  // Update the current time every minute for real-time "today" tracking
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000) // Update every minute

    return () => clearInterval(timer)
  }, [])

  // Generate month and year options
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: new Date(2000, i).toLocaleDateString('en-US', { month: 'long' }),
  }))

  const currentYear = month.getFullYear()
  const years = Array.from({ length: 201 }, (_, i) => currentYear - 100 + i)

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = new Date(month)
    newMonth.setMonth(parseInt(e.target.value))
    setMonth(newMonth)
  }

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = new Date(month)
    newMonth.setFullYear(parseInt(e.target.value))
    setMonth(newMonth)
  }

  return (
    <div className="space-y-4">
      {/* Month and Year Dropdowns */}
      <div className="flex gap-2 justify-center items-center mb-2">
        <select
          value={month.getMonth()}
          onChange={handleMonthChange}
          className={cn(
            'px-3 py-1.5 text-sm border border-border rounded-md bg-background',
            'hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            'cursor-pointer'
          )}
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <select
          value={month.getFullYear()}
          onChange={handleYearChange}
          className={cn(
            'px-3 py-1.5 text-sm border border-border rounded-md bg-background',
            'hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            'cursor-pointer'
          )}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {/* Calendar */}
      <DayPicker
        showOutsideDays={showOutsideDays}
        mode={props.mode ?? 'single'}
        month={month}
        onMonthChange={setMonth}
        today={currentTime}
        className={cn('p-3', className)}
        classNames={{
          months: 'flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4',
          month: 'space-y-4',
          caption: 'flex justify-center pt-1 relative items-center',
          caption_label: 'text-sm font-medium',
          nav: 'space-x-1 flex items-center',
          nav_button: cn(
            'h-8 w-8 bg-transparent p-0 hover:bg-accent transition-colors',
            'inline-flex items-center justify-center rounded-md border border-border'
          ),
          nav_button_previous: 'absolute left-1',
          nav_button_next: 'absolute right-1',
          table: 'w-full border-collapse space-y-1',
          head_row: 'flex',
          head_cell: 'text-muted-foreground rounded-md w-10 font-semibold text-xs uppercase',
          row: 'flex w-full mt-2',
          cell: cn(
            'text-center text-sm p-0 relative focus-within:relative focus-within:z-20',
            '[&:has([aria-selected].day-range-start)]:rounded-l-md',
            '[&:has([aria-selected].day-range-end)]:rounded-r-md',
            '[&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md'
          ),
          day: cn(
            'h-10 w-10 p-0 font-normal aria-selected:opacity-100 transition-all',
            'hover:bg-accent rounded-md cursor-pointer',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1'
          ),
          day_range_start: 'day-range-start',
          day_range_end: 'day-range-end',
          day_selected:
            'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground font-semibold',
          day_today: 'bg-accent text-accent-foreground font-bold border-2 border-primary',
          day_outside: 'text-muted-foreground opacity-50 hover:opacity-75',
          day_disabled: 'text-muted-foreground opacity-50 cursor-not-allowed hover:bg-transparent',
          day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
          day_hidden: 'invisible',
          ...classNames,
        }}
        components={{
          Chevron: ({ orientation }) => {
            if (orientation === 'left') {
              return <ChevronLeft className="h-4 w-4" />
            }
            return <ChevronRight className="h-4 w-4" />
          },
        }}
        {...props}
      />
    </div>
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }
