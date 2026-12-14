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
const named = (p: string, names: string[]) => names.map((name, i) => ({ id: `${p}-${i + 1}`, name, active: true }))
export async function seed(tx?: Transaction) {
  const t = <T,>(n: string) => (tx ? tx.table(n) : db.table(n)) as Table<T, string>
  await t('sectors').bulkPut(named('sec', ['Padaria', 'Biscoitos', 'Limpeza', 'Fitness', 'Bebidas', 'Confeitaria']))
  await t('industries').bulkPut(named('ind', ['Bauducco', 'Dr. Oetker', 'Vale Fértil', 'Jasmine', 'Reckitt', 'Zanlorenzi', 'Lindt', 'Nutrata', 'Lowçucar / Sakura', 'Queensberry']))
}
db.on('populate', tx => seed(tx))
// Remove a loja de exemplo das instalações antigas, só se nunca foi usada.
export const removeDemo = () => db.transaction('rw', db.stores, db.routes, db.visits, db.lots, async () => {
  if (!(await db.stores.get('store-demo'))?.demo) return
  if ((await db.routes.filter(r => r.storeIds.includes('store-demo')).count()) || (await db.visits.where('storeId').equals('store-demo').count()) || (await db.lots.where('storeId').equals('store-demo').count())) return
  await db.stores.delete('store-demo')
})
