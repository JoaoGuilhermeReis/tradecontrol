import { getPeriods } from '../services/products'
import { todayPlan } from '../services/visits'
import { db } from './db'
import type { DashboardData } from '../domain/models'
import { daysUntil } from '../services/dates'
export async function dashboard(now = new Date()): Promise<DashboardData> {
  const plan = await todayPlan(now)
  const [visits, lots, sectors, photos, issues] = await Promise.all([
    db.visits.toArray(), db.lots.toArray(),
    db.visitSectors.filter(s => s.status === 'done').count(), db.photos.count(),
    db.issues.where('status').equals('open').count(),
  ])
  const periods = await getPeriods()
  const days = lots.map(l => daysUntil(l.expiresOn, now))
  const month = visits.filter(v => {
    const d = new Date(v.startedAt)
    return v.endedAt && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  return { today: plan.next[0], next: plan.next.slice(1), visitsMonth: new Set(month.map(v => v.storeId)).size,
    sectorsDone: sectors, photos, issues,
    expired: days.filter(d => d < 0).length, expiring: days.filter(d => d >= 0 && d <= periods[2]).length }
}
