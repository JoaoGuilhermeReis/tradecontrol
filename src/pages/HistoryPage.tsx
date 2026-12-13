import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { db } from '../data/db'
import { loadReport, br } from '../services/report'
import { Select, Img, btn, field } from '../components/ui'
export default function HistoryPage() {
  const [q, setQ] = useState({ store: '', industry: '', from: '', to: '' })
  const [zoom, setZoom] = useState<Blob>()
  const d = useLiveQuery(async () => ({ stores: await db.stores.toArray(), industries: await db.industries.toArray(), reports: await Promise.all((await db.visits.orderBy('startedAt').reverse().toArray()).map(v => loadReport(v.id))) }))
  if (!d) return <p>Carregando…</p>
  const day = (iso: string) => new Date(iso).toLocaleDateString('sv')
  const list = d.reports.filter(r => (!q.store || r.visit.storeId === q.store) && (!q.from || day(r.visit.startedAt) >= q.from) && (!q.to || day(r.visit.startedAt) <= q.to) &&
    (!q.industry || [...r.lots, ...r.photos, ...r.issues].some(x => x.industryId === q.industry)))
  const now = new Date()
  const chart = [5, 4, 3, 2, 1, 0].map(n => {
    const m = new Date(now.getFullYear(), now.getMonth() - n, 1)
    return { mes: m.toLocaleDateString('pt-BR', { month: 'short' }), Visitas: list.filter(r => day(r.visit.startedAt).slice(0, 7) === day(m.toISOString()).slice(0, 7)).length }
  })
  const mine = <T extends { industryId: string }>(a: T[]) => a.filter(x => !q.industry || x.industryId === q.industry)
  return <div className="mx-auto max-w-2xl space-y-3">
    <h1 className="text-2xl font-bold">Histórico</h1>
    <div className="grid grid-cols-2 gap-2">
      <Select label="Todas as lojas" value={q.store} options={d.stores} onChange={store => setQ({ ...q, store })} />
      <Select label="Todas as indústrias" value={q.industry} options={d.industries} onChange={industry => setQ({ ...q, industry })} />
      <label>De<input type="date" className={field} value={q.from} onChange={e => setQ({ ...q, from: e.target.value })} /></label>
      <label>Até<input type="date" className={field} value={q.to} onChange={e => setQ({ ...q, to: e.target.value })} /></label>
    </div>
    <div className="h-48 rounded-xl bg-white p-2"><ResponsiveContainer><BarChart data={chart}><XAxis dataKey="mes" /><YAxis allowDecimals={false} width={28} /><Tooltip /><Bar dataKey="Visitas" fill="#2463c4" /></BarChart></ResponsiveContainer></div>
    {!list.length && <p>Nenhuma visita encontrada.</p>}
    {list.map(r => <details key={r.visit.id} className="rounded-xl bg-white p-3">
      <summary><b>{r.store}</b> {new Date(r.visit.startedAt).toLocaleString('pt-BR')}{!r.visit.endedAt && ' (em andamento)'}</summary>
      <p>{r.marks.filter(m => m.status === 'done').length}/{r.marks.length} setores, {mine(r.lots).length} produtos, {mine(r.photos).length} fotos, {mine(r.issues).length} ocorrências</p>
      {mine(r.lots).map(l => <p key={l.id}>{l.product}: {l.quantity} un., vence {br(l.expiresOn)}</p>)}
      {mine(r.issues).map(i => <p key={i.id}>{i.type}: {i.description} ({i.status === 'open' ? 'pendente' : 'resolvida'})</p>)}
      <div className="flex flex-wrap gap-2">{mine(r.photos).map(p => <button key={p.id} aria-label="Ampliar foto" onClick={() => setZoom(p.blob)}><Img blob={p.blob} className="h-20 w-20 rounded-lg object-cover" /></button>)}</div>
      <Link className={`${btn} mt-2 inline-block`} to={`/relatorios?v=${r.visit.id}`}>Exportar relatório</Link>
    </details>)}
    {zoom && <button aria-label="Fechar foto" className="fixed inset-0 z-20 bg-black/90 p-4" onClick={() => setZoom(undefined)}><Img blob={zoom} className="m-auto max-h-full max-w-full" /></button>}
  </div>
}
