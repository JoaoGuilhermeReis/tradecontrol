import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { db } from './data/db'
import * as v from './services/visits'
test('rota do dia e ciclo da visita', async () => {
  await db.stores.add({ id: 'store-demo', name: 'Teste', active: true })
  await db.routes.add({ id: 'r', name: 'R', weekdays: [new Date().getDay()], storeIds: ['store-demo'] })
  expect((await v.todayPlan()).next).toHaveLength(1)
  await v.startVisit('store-demo')
  await expect(v.startVisit('store-demo')).rejects.toThrow()
  expect(await db.visitSectors.count()).toBe(8)
  const open = (await v.openVisit())!
  await v.finishVisit(open.id)
  expect((await v.todayPlan()).next).toHaveLength(0)
  await v.reopenVisit(open.id)
  expect((await v.openVisit())?.id).toBe(open.id)
})
