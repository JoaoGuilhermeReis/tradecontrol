import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { loadReport, whatsappText } from '../services/report'
import { Select, btn, main, field } from '../components/ui'
export default function ReportsPage() {
  const [params] = useSearchParams()
  const [pick, setPick] = useState(params.get('v') ?? ''), [by, setBy] = useState<'industry' | 'sector'>('industry'), [photos, setPhotos] = useState(true), [msg, setMsg] = useState('')
  const visits = useLiveQuery(async () => { const s = await db.stores.toArray(); return (await db.visits.orderBy('startedAt').reverse().toArray()).map(v => ({ id: v.id, name: `${s.find(x => x.id === v.storeId)?.name} - ${new Date(v.startedAt).toLocaleString('pt-BR')}` })) })
  const id = pick || visits?.[0]?.id
  const r = useLiveQuery(async () => id ? loadReport(id) : undefined, [id])
  if (!visits?.length) return <p>Faça uma visita para gerar relatórios.</p>
  if (!r) return <p>Carregando…</p>
  const text = whatsappText(r, by)
  const run = (fn: (m: typeof import('../services/exports')) => unknown) => import('../services/exports').then(fn).then(() => setMsg('Arquivo gerado.')).catch(() => setMsg('Falha ao gerar o arquivo.'))
  return <div className="mx-auto max-w-2xl space-y-3">
    <h1 className="text-2xl font-bold">Relatórios</h1><p role="status">{msg}</p>
    <Select label="Visita" value={id!} options={visits} onChange={setPick} />
    <select aria-label="Organizar por" className={field} value={by} onChange={e => setBy(e.target.value as typeof by)}><option value="industry">Por indústria</option><option value="sector">Por setor</option></select>
    <label className="block"><input type="checkbox" checked={photos} onChange={e => setPhotos(e.target.checked)} /> Incluir fotos no PDF</label>
    <button className={main} onClick={() => run(m => m.pdf(r, by, photos))}>Gerar PDF</button>
    <button className={btn} onClick={() => run(m => m.sheet(r, 'xlsx'))}>Excel</button> <button className={btn} onClick={() => run(m => m.sheet(r, 'csv'))}>CSV</button>
    <h2 className="font-bold">Resumo para WhatsApp</h2>
    <pre className="whitespace-pre-wrap rounded-xl bg-white p-3 text-sm">{text}</pre>
    <button className={btn} onClick={() => navigator.clipboard.writeText(text).then(() => setMsg('Resumo copiado.')).catch(() => setMsg('Selecione o texto e copie.'))}>Copiar</button> <a className={btn} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>Abrir WhatsApp</a>
    <p className="text-sm">As fotos não vão junto com o texto. Envie o PDF separadamente.</p>
  </div>
}
