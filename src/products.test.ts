import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { db } from './data/db'
import { saveLot, status } from './services/products'
test('lotes separados por validade e PVPS', async () => {
  const f = { barcode: '7890000000000', name: 'Teste', industryId: 'ind-1', sectorId: 'sec-2', storeId: 'store-demo', quantity: 2, expiresOn: '2027-01-10', notes: '' }
  await saveLot(f); await saveLot(f)
  expect(await saveLot({ ...f, expiresOn: '2027-02-10' })).toBe('2027-01-10')
  expect((await db.lots.toArray()).map(l => l.quantity).sort()).toEqual([2, 4])
  expect(await db.products.count()).toBe(1)
  expect(status('2027-01-10', [7, 15, 30], new Date(2027, 0, 5))[0]).toBe('Crítico')
})
