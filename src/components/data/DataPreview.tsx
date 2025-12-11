import { useMemo, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

type DataPreviewProps = {
  rows: Array<Record<string, string | number>>
}

export function DataPreview({ rows }: DataPreviewProps) {
  const parentRef = useRef<HTMLDivElement | null>(null)
  const columns = useMemo(() => Object.keys(rows[0] ?? {}), [rows])

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 44,
    overscan: 8,
  })

  if (!rows.length) return null

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Weather preview (first 50 rows)</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={parentRef}
          className="relative h-72 overflow-auto rounded-md border border-border/70 bg-muted/10"
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            <table className="absolute top-0 w-full text-sm">
              <thead className="sticky top-0 bg-background/95 backdrop-blur border-b border-border/60">
                <tr>
                  {columns.map((col) => (
                    <th key={col} className="px-3 py-2 text-left font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const row = rows[virtualRow.index]
                  return (
                    <tr
                      key={virtualRow.index}
                      className="border-b border-border/40 odd:bg-muted/10"
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    >
                      {columns.map((col) => (
                        <td key={col} className="px-3 py-2">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

