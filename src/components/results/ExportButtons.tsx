import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import type { MaintenanceAction } from '@/types'
import { Button } from '../ui/button'
import { Download, LinkIcon, Table as TableIcon } from 'lucide-react'

type ExportButtonsProps = {
  plan: MaintenanceAction[]
  targetId: string
}

export function ExportButtons({ plan, targetId }: ExportButtonsProps) {
  const exportPdf = async () => {
    const element = document.getElementById(targetId)
    if (!element) return
    const canvas = await html2canvas(element, { scale: 2 })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const width = pdf.internal.pageSize.getWidth()
    const height = (canvas.height * width) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, width, height)
    pdf.save('chronotrack-report.pdf')
    toast.success('PDF exported')
  }

  const exportCsv = () => {
    const header = 'Action,Due,Priority,Cost'
    const rows = plan.map((p) => `${p.action},${formatDate(p.due)},${p.priority},${p.cost}`)
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'maintenance-plan.csv')
    link.click()
    URL.revokeObjectURL(url)
    toast.success('CSV downloaded')
  }

  const copyShareLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    toast.success('Share link copied')
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" onClick={exportPdf}>
        <Download className="mr-2 h-4 w-4" />
        Export PDF
      </Button>
      <Button variant="outline" onClick={exportCsv}>
        <TableIcon className="mr-2 h-4 w-4" />
        Export CSV
      </Button>
      <Button variant="ghost" onClick={copyShareLink}>
        <LinkIcon className="mr-2 h-4 w-4" />
        Copy share link
      </Button>
    </div>
  )
}

