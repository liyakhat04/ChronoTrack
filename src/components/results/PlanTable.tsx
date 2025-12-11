import { formatCurrency, formatDate } from '@/lib/utils'
import type { MaintenanceAction } from '@/types'
import { Badge } from '../ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'

type PlanTableProps = {
  rows: MaintenanceAction[]
}

export function PlanTable({ rows }: PlanTableProps) {
  const badgeVariant = (priority: MaintenanceAction['priority']) =>
    priority === 'High' ? 'danger' : priority === 'Medium' ? 'warning' : 'secondary'

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Maintenance plan</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="text-right">Est. cost</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.action + row.due}>
                <TableCell className="font-medium">{row.action}</TableCell>
                <TableCell>{formatDate(row.due)}</TableCell>
                <TableCell>
                  <Badge variant={badgeVariant(row.priority)}>{row.priority}</Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(row.cost)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

