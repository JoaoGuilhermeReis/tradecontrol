import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { uid } from '../services/visits'
import { compress } from '../services/images'
import { Select, btn, field } from './ui'
import type { Visit, Issue } from '../domain/models'
const opts = (l: string[]) => l.map(n => ({ id: n, name: n }))
const blank = { sectorId: '', industryId: '', productId: '', type: '', description: '', priority: 'medium' as Issue['priority'] }
export default function Issues({ visit }: { visit: Visit }) {
  const [f, setF] = useState(blank), [file, setFile] = useState<File>(), [msg, setMsg] = useState('')
  const d = useLiveQuery(async () => ({ issues: (await db.issues.toArray()).filter(i => i.visitId === visit.id || (i.storeId === visit.storeId && i.status === 'open')), sectors: await db.sectors.toArray(), industries: await db.industries.toArray(), products: await db.products.toArray() }))
  if (!d) return null
  const save = async () => {
    if (!f.sectorId || !f.industryId || !f.type) return setMsg('Escolha tipo, setor e indústria.')
    try {
      const now = new Date().toISOString(), photoId = file ? uid() : undefined
      if (file) await db.photos.add({ id: photoId!, visitId: visit.id, storeId: visit.storeId, sectorId: f.sectorId, industryId: f.industryId, takenAt: now, notes: f.type, blob: await compress(file) })
      await db.issues.add({ ...f, id: uid(), visitId: visit.id, storeId: visit.storeId, status: 'open', createdAt: now, photoId })
      setF(blank); setFile(undefined); setMsg('Ocorrência registrada.')
    } catch { setMsg('Não foi possível salvar a ocorrência.') }
  }
  return <section className="space-y-2 rounded-xl bg-white p-4">
    <h2 className="font-bold">Ocorrências</h2><p role="status">{msg}</p>
    {d.issues.map(i => <p key={i.id}>{i.type} ({d.industries.find(x => x.id === i.industryId)?.name}) {i.description} <button className={btn} onClick={() => db.issues.update(i.id, { status: i.status === 'open' ? 'solved' : 'open' })}>{i.status === 'open' ? 'Resolver' : 'Resolvida (reabrir)'}</button></p>)}
    {!visit.endedAt && <details><summary>Nova ocorrência</summary><div className="space-y-2">
      <Select label="Tipo" value={f.type} options={opts(['Ruptura de produto', 'Produto próximo do vencimento', 'Produto vencido', 'Falta de estoque', 'Problema na exposição', 'Gôndola desorganizada', 'Necessidade de reposição', 'Outros'])} onChange={type => setF({ ...f, type })} />
      <Select label="Setor" value={f.sectorId} options={d.sectors} onChange={sectorId => setF({ ...f, sectorId })} />
      <Select label="Indústria" value={f.industryId} options={d.industries} onChange={industryId => setF({ ...f, industryId })} />
      <Select label="Produto (opcional)" value={f.productId} options={d.products} onChange={productId => setF({ ...f, productId })} />
      <textarea className={field} placeholder="Descrição" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
      <select aria-label="Prioridade" className={field} value={f.priority} onChange={e => setF({ ...f, priority: e.target.value as Issue['priority'] })}><option value="low">Prioridade baixa</option><option value="medium">Prioridade média</option><option value="high">Prioridade alta</option></select>
      <label className="block">Foto (opcional)<input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0])} /></label>
      <button className={btn} onClick={save}>Registrar</button>
    </div></details>}
  </section>
}
