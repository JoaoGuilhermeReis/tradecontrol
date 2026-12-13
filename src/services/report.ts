import { db } from '../data/db'
import { daysUntil } from './dates'
import { getPeriods } from './products'
export const br = (d: string) => d.split('-').reverse().join('/')
export async function loadReport(visitId: string) {
  const visit = (await db.visits.get(visitId))!
  const [store, sectors, industries, products, allLots, marks, photos, issues, periods] = await Promise.all([db.stores.get(visit.storeId), db.sectors.toArray(), db.industries.toArray(), db.products.toArray(), db.lots.toArray(), db.visitSectors.where('visitId').equals(visitId).sortBy('sectorId'), db.photos.where('visitId').equals(visitId).toArray(), db.issues.where('visitId').equals(visitId).toArray(), getPeriods()])
  const name = (l: { id: string; name: string }[], id: string) => l.find(x => x.id === id)?.name ?? ''
  const lots = allLots.filter(l => l.visitId === visitId || l.visitIds?.includes(visitId)).map(l => {
    const p = products.find(p => p.id === l.productId)!
    return { ...l, product: p.name, barcode: p.barcode, industryId: p.industryId, industry: name(industries, p.industryId), sector: name(sectors, l.sectorId) }
  })
  return { visit, store: store?.name ?? '', sectors, industries, marks: marks.map(m => ({ ...m, name: name(sectors, m.sectorId) })), lots, photos, issues, periods, name }
}
export type Report = Awaited<ReturnType<typeof loadReport>>
export function whatsappText(r: Report, by: 'industry' | 'sector') {
  const near = (e: string) => { const d = daysUntil(e); return d >= 0 && d <= r.periods[2] }
  const out = [`*RELATÓRIO DE VISITA - ${r.store.toUpperCase()}*`, '', `📅 Data: ${new Date(r.visit.startedAt).toLocaleDateString('pt-BR')}`, '', '*SETORES*', ...r.marks.map(m => `${m.status === 'done' ? '✅' : '❌'} ${m.name}`)]
  const key = by === 'industry' ? 'industryId' as const : 'sectorId' as const
  for (const g of by === 'industry' ? r.industries : r.sectors) {
    const lots = r.lots.filter(l => l[key] === g.id), photos = r.photos.filter(p => p[key] === g.id).length, issues = r.issues.filter(i => i[key] === g.id)
    if (!lots.length && !photos && !issues.length) continue
    out.push('', `*${g.name.toUpperCase()}*`, `- Produtos registrados: ${lots.length}`, ...lots.map(l => `  • ${l.product}: ${l.quantity} un., validade ${br(l.expiresOn)}`), `- Fotografias: ${photos}`, ...issues.map(i => `- Ocorrência: ${i.type} ${i.description}`))
  }
  out.push('', '*ALERTAS*', `⚠️ Próximos do vencimento: ${r.lots.filter(l => near(l.expiresOn)).length}`, `🔴 Vencidos: ${r.lots.filter(l => daysUntil(l.expiresOn) < 0).length}`, '', r.visit.endedAt ? '*VISITA FINALIZADA.*' : '*VISITA EM ANDAMENTO.*')
  return out.join('\n')
}
