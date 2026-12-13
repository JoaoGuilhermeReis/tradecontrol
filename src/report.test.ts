import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { db } from './data/db'
import { saveLot } from './services/products'
import { startVisit, openVisit } from './services/visits'
import { loadReport, whatsappText } from './services/report'
import { createBackup, restoreBackup } from './services/backup'
test('relatório e backup da imagem do produto', async () => {
  await db.open(); await startVisit('store-demo')
  const id = (await openVisit())!.id
  await saveLot({ barcode: '7890000000000', name: 'Teste', industryId: 'ind-1', sectorId: 'sec-2', storeId: 'store-demo', quantity: 3, expiresOn: '2030-01-01', notes: '' }, id)
  expect(whatsappText(await loadReport(id), 'industry')).toContain('Teste: 3 un.')
  const p = (await db.products.toArray())[0]
  await db.products.update(p.id, { image: new Blob(['img']) })
  await restoreBackup(await createBackup(), 'replace')
  expect(await (await db.products.get(p.id))!.image!.text()).toBe('img')
})
