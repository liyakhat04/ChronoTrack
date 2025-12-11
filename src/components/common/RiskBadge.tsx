import { Badge } from '../ui/badge'

type RiskBadgeProps = {
  risk: 'Low' | 'Medium' | 'High'
}

export function RiskBadge({ risk }: RiskBadgeProps) {
  const variant = risk === 'Low' ? 'success' : risk === 'Medium' ? 'warning' : 'danger'
  return <Badge variant={variant}>{risk} risk</Badge>
}

