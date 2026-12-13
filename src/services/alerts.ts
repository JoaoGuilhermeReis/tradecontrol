import type { DashboardData } from '../domain/models'
export type Alert = { level: 'critical' | 'warn'; text: string }
export function buildAlerts(d: DashboardData): Alert[] {
  const a: Alert[] = []
  if (d.expired) a.push({ level: 'critical', text: `Vencidos para retirar: ${d.expired}` })
  if (d.expiring) a.push({ level: 'warn', text: `Próximos do vencimento: ${d.expiring}` })
  if (d.issues) a.push({ level: 'warn', text: `Ocorrências pendentes: ${d.issues}` })
  return a
}
