import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { openVisit, uid } from '../services/visits'
import { compress } from '../services/images'
import { Img, Select, btn, main, field } from '../components/ui'
export default function PhotosPage() {
  const [tag, setTag] = useState({ industryId: '', sectorId: '', notes: '' })
  const [q, setQ] = useState({ industry: '', sector: '', store: '', date: '' })
  const [openId, setOpen] = useState('')
  const [msg, setMsg] = useState('')
  const d = useLiveQuery(async () => ({ photos: (await db.photos.toArray()).sort((a, b) => b.takenAt.localeCompare(a.takenAt)), visit: await openVisit(), stores: await db.stores.toArray(), sectors: await db.sectors.toArray(), industries: await db.industries.toArray() }))
  if (!d) return <p>Carregando…</p>
  const ready = d.visit && tag.industryId && tag.sectorId
  const add = async (files: File[]) => {
    try {
      for (const f of files) await db.photos.add({ id: uid(), visitId: d.visit!.id, storeId: d.visit!.storeId, ...tag, takenAt: new Date().toISOString(), blob: await compress(f) })
      setMsg('Foto salva.')
    } catch { setMsg('Não foi possível salvar a foto. Verifique o espaço do aparelho.') }
  }
  const name = (list: { id: string; name: string }[], id: string) => list.find(x => x.id === id)?.name
  const list = d.photos.filter(p => (!q.industry || p.industryId === q.industry) && (!q.sector || p.sectorId === q.sector) && (!q.store || p.storeId === q.store) && (!q.date || new Date(p.takenAt).toLocaleDateString('sv') === q.date))
  const open = d.photos.find(p => p.id === openId)
  if (open) return <div className="mx-auto max-w-2xl space-y-2">
    <button className={btn} onClick={() => setOpen('')}>Voltar</button>
    <Img blob={open.blob} className="w-full rounded-xl" />
    <p>{name(d.stores, open.storeId)}, {new Date(open.takenAt).toLocaleString('pt-BR')}</p>
    <Select label="Indústria" value={open.industryId} options={d.industries} onChange={v => v && db.photos.update(open.id, { industryId: v })} />
    <Select label="Setor" value={open.sectorId} options={d.sectors} onChange={v => v && db.photos.update(open.id, { sectorId: v })} />
    <input key={open.id} className={field} placeholder="Observação" defaultValue={open.notes} onBlur={e => db.photos.update(open.id, { notes: e.target.value })} />
    <button className={btn} onClick={() => confirm('Excluir a foto?') && db.photos.delete(open.id)}>Excluir</button>
  </div>
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <p role="status">{d.visit ? msg || `Visita aberta: ${name(d.stores, d.visit.storeId)}` : 'Inicie uma visita para fotografar.'}</p>
      <Select label="Indústria (obrigatório)" value={tag.industryId} options={d.industries} onChange={industryId => setTag({ ...tag, industryId })} />
      <Select label="Setor (obrigatório)" value={tag.sectorId} options={d.sectors} onChange={sectorId => setTag({ ...tag, sectorId })} />
      <input className={field} placeholder="Observação" value={tag.notes} onChange={e => setTag({ ...tag, notes: e.target.value })} />
      {[['REGISTRAR FOTO DA GÔNDOLA', true], ['Escolher da galeria', false]].map(([label, camera]) => <label key={String(label)} className={`block text-center ${camera ? main : btn} ${ready ? 'cursor-pointer' : 'opacity-40'}`}>{label}
        <input className="sr-only" type="file" accept="image/*" capture={camera ? 'environment' : undefined} multiple={!camera} disabled={!ready} onChange={e => { add([...(e.target.files ?? [])]); e.target.value = '' }} /></label>)}
      <div className="grid grid-cols-2 gap-2">
        <Select label="Todas as lojas" value={q.store} options={d.stores} onChange={store => setQ({ ...q, store })} />
        <Select label="Todas as indústrias" value={q.industry} options={d.industries} onChange={industry => setQ({ ...q, industry })} />
        <Select label="Todos os setores" value={q.sector} options={d.sectors} onChange={sector => setQ({ ...q, sector })} />
        <input aria-label="Data" type="date" className={field} value={q.date} onChange={e => setQ({ ...q, date: e.target.value })} />
      </div>
      <div className="grid grid-cols-3 gap-2">{list.map(p => <button key={p.id} onClick={() => setOpen(p.id)}><Img blob={p.blob} className="aspect-square w-full rounded-lg object-cover" /><small>{name(d.industries, p.industryId)}</small></button>)}</div>
    </div>
  )
}
