import { db } from '../data/db'
import type { RoutePlan, Store, VisitSector } from '../domain/models'
const day = (d: Date) => d.toLocaleDateString('sv')
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export async function todayPlan(now = new Date()) {
  const [stores, routes, pick] = await Promise.all([db.stores.toArray(), db.routes.toArray(), db.settings.get('routeToday')])
  const chosen = pick?.value as { date: string; routeId: string } | undefined
  const route: RoutePlan | undefined = (chosen?.date === day(now) && routes.find(r => r.id === chosen.routeId)) || routes.find(r => r.weekdays.includes(now.getDay()))
  const list = route ? route.storeIds.map(id => stores.find(s => s.id === id && s.active)).filter((s): s is Store => !!s) : []
  const today = (await db.visits.toArray()).filter(v => v.endedAt && day(new Date(v.startedAt)) === day(now))
  const done = today.map(v => v.storeId), doneIds: Record<string, string> = Object.fromEntries(today.map(v => [v.storeId, v.id]))
  return { route, list, done, doneIds, next: list.filter(s => !done.includes(s.id)) }
}
export const chooseRoute = (routeId: string) => db.settings.put({ id: 'routeToday', value: { date: day(new Date()), routeId } })
export const openVisit = () => db.visits.filter(v => !v.endedAt).first()
export const startVisit = (storeId: string) => db.transaction('rw', db.visits, db.visitSectors, db.sectors, async () => {
  if (await openVisit()) throw new Error('Finalize a visita em andamento antes de iniciar outra.')
  const id = uid()
  await db.visits.add({ id, storeId, startedAt: new Date().toISOString() })
  await db.visitSectors.bulkAdd((await db.sectors.filter(s => s.active).toArray()).map(s => ({ id: `${id}:${s.id}`, visitId: id, sectorId: s.id, status: 'pending' as const })))
})
export const setSector = (id: string, changes: Partial<VisitSector>) => db.visitSectors.update(id, changes)
export const finishVisit = (id: string) => db.visits.update(id, { endedAt: new Date().toISOString() })
export async function reopenVisit(id: string) {
  if (await openVisit()) throw new Error('Já existe uma visita aberta.')
  await db.visits.update(id, { endedAt: undefined })
}
