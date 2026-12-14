import { db } from '../data/db'
import { uid } from './visits'
import { daysUntil } from './dates'
export type Periods = [number, number, number]
export const getPeriods = async () => ((await db.settings.get('periods'))?.value as Periods) ?? [7, 15, 30]
export function status(date: string, [c, a, m]: Periods, now = new Date()): [string, string] {
  const d = daysUntil(date, now)
  return d < 0 ? ['Vencido', 'bg-red-600 text-white'] : d === 0 ? ['Vence hoje', 'bg-red-600 text-white'] : d <= c ? ['Crítico', 'bg-red-100 text-red-800']
    : d <= a ? ['Atenção', 'bg-amber-200'] : d <= m ? ['Monitorar', 'bg-amber-50'] : ['Normal', 'bg-green-100']
}
export interface LotForm { id?: string; barcode: string; name: string; industryId: string; sectorId: string; storeId: string; quantity: number; expiresOn: string; notes: string; image?: Blob }
export const saveLot = (f: LotForm, visitId?: string) => db.transaction('rw', db.products, db.lots, async () => {
  const barcode = f.barcode.trim(), name = f.name.trim()
  if (!barcode || !name || !f.industryId || !f.sectorId || !f.storeId || !f.expiresOn || !(f.quantity > 0)) throw new Error('Preencha código, nome, indústria, setor, loja, quantidade e validade.')
  const product = await db.products.where('barcode').equals(barcode).first(), productId = product?.id ?? uid()
  await db.products.put({ ...product, id: productId, barcode, name, industryId: f.industryId, ...(f.image && { image: f.image }) })
  const lots = await db.lots.where('productId').equals(productId).toArray()
  const same = lots.find(l => l.id !== f.id && l.storeId === f.storeId && l.sectorId === f.sectorId && l.expiresOn === f.expiresOn)
  if (same && f.id) throw new Error('Já existe outro lote igual. Edite a quantidade dele.')
  const old = lots.find(l => l.id === f.id)
  await db.lots.put({ id: same?.id ?? f.id ?? uid(), productId, storeId: f.storeId, sectorId: f.sectorId, visitId: old?.visitId ?? visitId ?? same?.visitId, visitIds: [...new Set([...((old ?? same)?.visitIds ?? []), (old ?? same)?.visitId, f.id ? undefined : visitId].filter((v): v is string => !!v))], quantity: f.quantity + (same && same.visitId === visitId ? same.quantity : 0), expiresOn: f.expiresOn, notes: f.notes })
  // PVPS: avisa se há lote mais antigo na mesma loja
  return lots.filter(l => l.id !== f.id && l.storeId === f.storeId && l.expiresOn < f.expiresOn).map(l => l.expiresOn).sort()[0]
})
