import Dexie, { type Table, type Transaction } from 'dexie'
import type * as M from '../domain/models'
export const db = new Dexie('tradecontrol') as Dexie & {
  stores: Table<M.Store, string>; routes: Table<M.RoutePlan, string>; industries: Table<M.Named, string>
  sectors: Table<M.Named, string>; products: Table<M.Product, string>; lots: Table<M.Lot, string>
  visits: Table<M.Visit, string>; visitSectors: Table<M.VisitSector, string>; photos: Table<M.Photo, string>
  issues: Table<M.Issue, string>; restock: Table<M.Restock, string>; settings: Table<M.Setting, string>
}
db.version(1).stores({
  stores: 'id,name', routes: 'id', industries: 'id,name', sectors: 'id', products: 'id,&barcode,industryId',
  lots: 'id,productId,storeId,expiresOn,visitId', visits: 'id,storeId,startedAt',
  visitSectors: 'id,visitId', photos: 'id,visitId,storeId,industryId', issues: 'id,visitId,status', settings: 'id',
})
db.version(2).stores({ restock: 'id' })
const SECTORS = ['Padaria', 'Biscoitos', 'Limpeza', 'Fitness', 'Bebidas', 'Confeitaria', 'Molhos', 'Mercearia']
const INDUSTRIES = ['Bauducco', 'Dr. Oetker', 'Vale Fértil', 'Jasmine', 'Reckitt', 'Zanlorenzi', 'Lindt', 'Nutrata', 'Lowçucar', 'Queensberry', 'Sakura', 'Sublime']
const named = (p: string, names: string[]) => names.map((name, i) => ({ id: `${p}-${i + 1}`, name, active: true }))
export async function seed(tx?: Transaction) {
  const t = <T,>(n: string) => (tx ? tx.table(n) : db.table(n)) as Table<T, string>
  await t('sectors').bulkPut(named('sec', SECTORS))
  await t('industries').bulkPut(named('ind', INDUSTRIES))
}
db.on('populate', tx => seed(tx))
// Remove a loja de exemplo das instalações antigas, só se nunca foi usada.
export const removeDemo = () => db.transaction('rw', db.stores, db.routes, db.visits, db.lots, async () => {
  if (!(await db.stores.get('store-demo'))?.demo) return
  if ((await db.routes.filter(r => r.storeIds.includes('store-demo')).count()) || (await db.visits.where('storeId').equals('store-demo').count()) || (await db.lots.where('storeId').equals('store-demo').count())) return
  await db.stores.delete('store-demo')
})
// Atualiza o catálogo de instalações antigas (setores/indústrias novos), sem apagar nada.
export const migrateCatalog = () => db.transaction('rw', db.sectors, db.industries, db.visits, db.visitSectors, async () => {
  for (const s of named('sec', SECTORS)) if (!(await db.sectors.get(s.id))) await db.sectors.put(s)
  if ((await db.industries.get('ind-9'))?.name === 'Lowçucar / Sakura') await db.industries.update('ind-9', { name: 'Lowçucar' })
  for (const i of named('ind', INDUSTRIES)) if (!(await db.industries.get(i.id))) await db.industries.put(i)
  const open = await db.visits.filter(v => !v.endedAt).first()
  if (open) for (const s of await db.sectors.toArray()) if (s.active && !(await db.visitSectors.get(`${open.id}:${s.id}`))) await db.visitSectors.add({ id: `${open.id}:${s.id}`, visitId: open.id, sectorId: s.id, status: 'pending' })
})
