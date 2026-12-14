import { useState } from 'react'
import Issues from '../components/Issues'
import { Img } from '../components/ui'
import { Link, useSearchParams } from 'react-router-dom'
import ExportButtons from '../components/ExportButtons'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { openVisit, setSector, finishVisit, reopenVisit } from '../services/visits'
const btn = 'rounded-lg px-3 py-2 font-semibold bg-slate-200'
const tone = { pending: 'border-slate-300', doing: 'border-blue', done: 'border-green-600' }, label = { pending: 'Não iniciado', doing: 'Em andamento', done: 'Concluído' }
export default function VisitPage() {
  const [msg, setMsg] = useState('')
  const [params, setParams] = useSearchParams()
  const chosen = params.get('v')
  const [zoom, setZoom] = useState<Blob>()
  const data = useLiveQuery(async () => {
    const visit = chosen ? await db.visits.get(chosen) : await openVisit()
    if (!visit) return { visit, last: await db.visits.orderBy('startedAt').last() }
    return { visit, photos: await db.photos.where('visitId').equals(visit.id).toArray(), store: await db.stores.get(visit.storeId), sectors: await db.sectors.toArray(), items: await db.visitSectors.where('visitId').equals(visit.id).sortBy('sectorId') }
  }, [chosen])
  if (!data) return <p>Carregando…</p>
  const { visit, store, sectors, items = [], photos = [] } = data
  if (!visit) return <div className="mx-auto max-w-2xl space-y-3"><p>Nenhuma visita em andamento. <Link className="underline" to="/rota">Inicie pela sua rota</Link>.</p>
    {data.last && <><h2 className="font-bold">Última visita finalizada</h2><ExportButtons visitId={data.last.id} /><button className={btn} onClick={() => setParams({ v: data.last!.id })}>Ver detalhes</button></>}</div>
  const done = items.filter(i => i.status === 'done').length, time = (d: string) => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">{store?.name}</h1>
      <p>Início: {time(visit.startedAt)}. {visit.endedAt ? `Finalizada: ${time(visit.endedAt)}.` : 'Em andamento.'}</p>
      <progress className="w-full" value={done} max={items.length} /> <p>{done} de {items.length} setores concluídos</p>
      <p role="alert" className="text-red-700">{msg}</p>
      {items.map(i => <div key={i.id} className={`rounded-xl border-l-8 bg-white p-4 space-y-2 ${tone[i.status]}`}>
        <b>{sectors?.find(s => s.id === i.sectorId)?.name}</b> <span className="text-sm">{label[i.status]}</span>
        <div className="flex gap-2 overflow-x-auto">{photos.filter(p => p.sectorId === i.sectorId).map(p => <button key={p.id} aria-label="Ampliar foto" onClick={() => setZoom(p.blob)}><Img blob={p.blob} className="h-20 w-20 max-w-none rounded-lg object-cover" /></button>)}</div>
        <textarea aria-label="Observações" placeholder="Observações" className="w-full rounded-lg border border-slate-300 p-2" disabled={!!visit.endedAt} defaultValue={i.notes} onBlur={e => setSector(i.id, { notes: e.target.value })} />
        {!visit.endedAt && <div className="flex gap-2">
          {i.status === 'pending' && <button className={btn} onClick={() => setSector(i.id, { status: 'doing' })}>Iniciar</button>}
          {i.status !== 'done' && <button className={btn} onClick={() => setSector(i.id, { status: 'done' })}>Concluir</button>}
          {i.status === 'done' && <button className={btn} onClick={() => setSector(i.id, { status: 'doing' })}>Reabrir</button>}
        </div>}
      </div>)}
      {zoom && <button aria-label="Fechar foto" className="fixed inset-0 z-20 bg-black/90 p-4" onClick={() => setZoom(undefined)}><Img blob={zoom} className="m-auto max-h-full max-w-full" /></button>}
      <ExportButtons visitId={visit.id} />
      <Issues key={visit.id} visit={visit} />
      <Link className={`${btn} inline-block`} to="/fotos">Tirar fotos</Link> <Link className={`${btn} inline-block`} to="/produtos">Bipar produtos</Link>
      {visit.endedAt ? <button className={btn} onClick={() => reopenVisit(visit.id).then(() => setParams({})).catch(e => setMsg(e.message))}>Reabrir visita</button> :
        <button className="w-full rounded-xl bg-navy p-4 font-bold text-white" onClick={() => {
          const mins = Math.round((Date.now() - Date.parse(visit.startedAt)) / 60000)
          if (confirm(`Setores concluídos: ${done}\nPendentes: ${items.length - done}\nTempo: ${mins} min\n\nFinalizar visita?`)) finishVisit(visit.id).then(() => setParams({}))
        }}>Finalizar visita</button>}
    </div>
  )
}
