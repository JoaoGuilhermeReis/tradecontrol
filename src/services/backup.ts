import { db, seed, migrateCatalog } from '../data/db'
type Row = Record<string, any>
async function toBase64(b: Blob) {
  const u = new Uint8Array(await b.arrayBuffer()); let s = ''
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
  return btoa(s)
}
export async function createBackup() {
  const data: Record<string, Row[]> = {}
  await db.transaction('r', db.tables, async () => { for (const t of db.tables) data[t.name] = await t.toArray() })
  for (const rows of Object.values(data)) for (const r of rows) for (const k of ['blob', 'image']) if (r[k]) r[k] = { type: r[k].type, base64: await toBase64(r[k]) }
  return JSON.stringify({ app: 'TradeControl', version: 1, createdAt: new Date().toISOString(), data })
}
export function parseBackup(text: string): Record<string, Row[]> {
  let f: any
  try { f = JSON.parse(text) } catch { throw new Error('O arquivo não é um JSON válido.') }
  if (f?.app !== 'TradeControl' || f.version !== 1) throw new Error('Este arquivo não é um backup do TradeControl compatível.')
  for (const t of db.tables) {
    if (t.name === 'restock' && f.data && !f.data.restock) f.data.restock = [] // backups antigos
    const rows = f.data?.[t.name]
    if (!Array.isArray(rows) || rows.some(r => typeof r?.id !== 'string')) throw new Error(`Backup incompleto ou danificado em "${t.name}".`)
  }
  if (f.data.photos.some((p: Row) => typeof p.blob?.base64 !== 'string')) throw new Error('Há foto danificada no backup.')
  return f.data
}
export async function restoreBackup(text: string, mode: 'merge' | 'replace') {
  const data = parseBackup(text)
  for (const rows of Object.values(data)) for (const r of rows) for (const k of ['blob', 'image']) if (r[k]) r[k] = new Blob([Uint8Array.from(atob(r[k].base64), c => c.charCodeAt(0))], { type: r[k].type })
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      if (mode === 'replace') await t.clear()
      await t.bulkPut(data[t.name])
    }
  })
  await migrateCatalog()
}
export async function clearAll() {
  await db.transaction('rw', db.tables, async () => { for (const t of db.tables) await t.clear(); await seed() })
}
