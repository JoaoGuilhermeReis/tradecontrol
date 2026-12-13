import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { db } from './data/db'
import { dashboard } from './data/repository'
import { createBackup, restoreBackup, clearAll } from './services/backup'
test('dados e foto persistem e voltam do backup', async () => {
  await db.open()
  expect(await db.industries.count()).toBe(10)
  await db.lots.add({ id: 'l1', productId: 'p', storeId: 'store-demo', sectorId: 'sec-2', quantity: 12, expiresOn: '2020-01-01' })
  await db.photos.add({ id: 'f1', visitId: 'v', storeId: 'store-demo', industryId: 'ind-1', sectorId: 'sec-2', takenAt: '', blob: new Blob(['abc'], { type: 'image/jpeg' }) })
  db.close(); await db.open()
  expect((await dashboard()).expired).toBe(1)
  const file = await createBackup()
  await clearAll()
  expect(await db.photos.count()).toBe(0)
  await restoreBackup(file, 'replace')
  expect(await (await db.photos.get('f1'))!.blob.text()).toBe('abc')
  await expect(restoreBackup('{}', 'replace')).rejects.toThrow()
  expect(await db.lots.count()).toBe(1)
})
