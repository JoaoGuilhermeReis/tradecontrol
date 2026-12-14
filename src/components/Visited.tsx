import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { Img, btn } from './ui'
export default function Visited() {
  const [zoom, setZoom] = useState<Blob>()
  const d = useLiveQuery(async () => ({ visits: (await db.visits.orderBy('startedAt').reverse().toArray()).filter(v => v.endedAt), stores: await db.stores.toArray(), photos: await db.photos.toArray() }))
  if (!d) return <p>Carregando…</p>
  const day = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
  return <div className="space-y-3">
    {!d.visits.length && <p>Nenhuma visita finalizada ainda.</p>}
    {[...new Set(d.visits.map(v => day(v.startedAt)))].map(date => <section key={date} className="space-y-2">
      <h2 className="font-bold capitalize">{date}</h2>
      {d.visits.filter(v => day(v.startedAt) === date).map(v => <div key={v.id} className="space-y-2 rounded-xl bg-white p-3">
        <b>{d.stores.find(s => s.id === v.storeId)?.name}</b>
        <div className="flex flex-wrap gap-2">{d.photos.filter(p => p.visitId === v.id).map(p => <button key={p.id} aria-label="Ampliar foto" onClick={() => setZoom(p.blob)}><Img blob={p.blob} className="h-20 w-20 rounded-lg object-cover" /></button>)}</div>
        <Link className={`${btn} inline-block`} to={`/visita?v=${v.id}`}>Ver e exportar</Link>
      </div>)}
    </section>)}
    {zoom && <button aria-label="Fechar foto" className="fixed inset-0 z-20 bg-black/90 p-4" onClick={() => setZoom(undefined)}><Img blob={zoom} className="m-auto max-h-full max-w-full" /></button>}
  </div>
}
