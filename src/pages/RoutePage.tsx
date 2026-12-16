import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import Visited from '../components/Visited'
import { db } from '../data/db'
import { todayPlan, chooseRoute, startVisit, openVisit, uid } from '../services/visits'
import type { RoutePlan, Store } from '../domain/models'
const btn = 'rounded-lg px-3 py-2 font-semibold bg-slate-200', main = 'rounded-lg px-4 py-2 font-bold bg-blue text-white', box = 'rounded-xl bg-white p-4 space-y-2', field = 'w-full rounded-lg border border-slate-300 bg-white p-2'
const week = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export default function RoutePage() {
  const [tab, setTab] = useState(0)
  const [msg, setMsg] = useState('')
  const [route, setRoute] = useState<RoutePlan>()
  const [store, setStore] = useState<Store>()
  const [typed, setTyped] = useState('')
  const [added, setAdded] = useState<Store[]>([])
  const go = useNavigate()
  const plan = useLiveQuery(() => todayPlan())
  const open = useLiveQuery(async () => (await openVisit()) ?? null)
  const routes = useLiveQuery(() => db.routes.toArray()) ?? []
  const stores = useLiveQuery(() => db.stores.toArray()) ?? []
  const name = (id: string) => [...stores, ...added].find(s => s.id === id)?.name ?? 'Loja excluída'
  const move = (i: number, by: number) => {
    const ids = [...route!.storeIds];[ids[i], ids[i + by]] = [ids[i + by], ids[i]]
    setRoute({ ...route!, storeIds: ids })
  }
  const edit = (r?: RoutePlan) => { setRoute(r); setTyped(''); setAdded([]); setMsg('') }
  const withTyped = () => {
    const n = typed.trim()
    if (!n) return { plan: route!, news: added }
    const found = [...stores, ...added].find(s => s.name.toLowerCase() === n.toLowerCase())
    const s: Store = found ?? { id: uid(), name: n, active: true }
    return { plan: route!.storeIds.includes(s.id) ? route! : { ...route!, storeIds: [...route!.storeIds, s.id] }, news: found ? added : [...added, s] }
  }
  const save = async () => {
    const { plan: p, news } = withTyped()
    if (!p.storeIds.length) return setMsg('Digite o nome de pelo menos uma loja.')
    if (!p.weekdays.length) return setMsg('Marque pelo menos um dia da semana.')
    const all = [...stores, ...news], label = p.storeIds.map(id => all.find(s => s.id === id)?.name).join(', ')
    await db.transaction('rw', db.stores, db.routes, async () => {
      await db.stores.bulkPut(news.filter(s => p.storeIds.includes(s.id)))
      await db.routes.put({ ...p, name: label })
    })
    edit()
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2">{['Hoje', 'Editar rotas', 'Lojas', 'Visitadas'].map((t, i) => <button key={t} className={i === tab ? main : btn} onClick={() => setTab(i)}>{t}</button>)}</div>
      <p role="alert" className="text-red-700">{msg}</p>
      {tab === 0 && <>
        <label>Rota de hoje
          <select className={field} value={plan?.route?.id ?? ''} onChange={e => chooseRoute(e.target.value)}>
            <option value="" disabled>Nenhuma rota para hoje</option>
            {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        {!routes.length && <p>Crie sua primeira rota em "Editar rotas".</p>}
        {plan?.route && !plan.list.length && <p>Essa rota está sem lojas. Toque em "Editar rotas" para adicionar.</p>}
        {plan?.list.map((s, i) => <div key={s.id} className={box}>
          <b>{i + 1}. {s.name}</b><p>{[s.address, s.city].filter(Boolean).join(', ')}</p>
          {plan.done.includes(s.id) ? <button className={btn} onClick={() => go(`/visita?v=${plan.doneIds[s.id]}`)}>✅ Ver visita concluída</button> :
            open?.storeId === s.id ? <div className="space-y-2"><p className="font-semibold text-blue">▶ Visita em andamento desde {new Date(open.startedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p><button className={main} onClick={() => go('/visita')}>Continuar visita</button></div> :
            open ? <p className="text-sm">Finalize a visita em andamento para iniciar outra.</p> :
            <button className={main} onClick={() => startVisit(s.id).then(() => go('/visita')).catch(e => setMsg(e.message))}>Iniciar visita</button>}
        </div>)}
      </>}
      {tab === 3 && <Visited />}
      {tab === 1 && (route ? <div className={box}>
        <div className="flex gap-2">
          <input aria-label="Nome da loja" placeholder="Nome da loja" list="lojas" className={field} value={typed} onChange={e => setTyped(e.target.value)} />
          <button className={btn} onClick={() => { const x = withTyped(); setRoute(x.plan); setAdded(x.news); setTyped('') }}>Adicionar</button>
        </div>
        <datalist id="lojas">{stores.filter(s => s.active).map(s => <option key={s.id} value={s.name} />)}</datalist>
        <div className="flex flex-wrap gap-3">{week.map((w, d) => <label key={w}><input type="checkbox" checked={route.weekdays.includes(d)} onChange={() => setRoute({ ...route, weekdays: route.weekdays.includes(d) ? route.weekdays.filter(x => x !== d) : [...route.weekdays, d] })} /> {w}</label>)}</div>
        {route.storeIds.map((id, i) => <div key={id} className="flex items-center gap-2">
          <span className="flex-1">{i + 1}. {name(id)}</span>
          <button aria-label="Subir" className={btn} disabled={!i} onClick={() => move(i, -1)}>↑</button>
          <button aria-label="Descer" className={btn} disabled={i === route.storeIds.length - 1} onClick={() => move(i, 1)}>↓</button>
          <button className={btn} onClick={() => setRoute({ ...route, storeIds: route.storeIds.filter(x => x !== id) })}>Remover</button>
        </div>)}
        <button className={main} onClick={save}>Salvar rota</button> <button className={btn} onClick={() => edit()}>Cancelar</button>
      </div> : <>
        <button className={main} onClick={() => edit({ id: uid(), name: '', weekdays: [], storeIds: [] })}>Nova rota</button>
        {routes.map(r => <div key={r.id} className={box}><b>{r.name}</b><p>{r.weekdays.map(d => week[d]).join(', ')} ({r.storeIds.length} lojas)</p>
          <button className={btn} onClick={() => edit(r)}>Editar</button> <button className={btn} onClick={() => confirm(`Excluir a rota ${r.name}?`) && db.routes.delete(r.id)}>Excluir</button></div>)}
      </>)}
      {tab === 2 && (store ? <div className={box}>
        {([['name', 'Nome'], ['address', 'Endereço'], ['city', 'Cidade'], ['code', 'Identificação (opcional)'], ['notes', 'Observações']] as const).map(([k, label]) =>
          <label key={k} className="block">{label}<input className={field} value={store[k] ?? ''} onChange={e => setStore({ ...store, [k]: e.target.value })} /></label>)}
        <label><input type="checkbox" checked={store.active} onChange={e => setStore({ ...store, active: e.target.checked })} /> Ativa</label><br />
        <button className={main} onClick={async () => {
          const n = store.name.trim()
          if (!n || stores.some(s => s.id !== store.id && s.name.toLowerCase() === n.toLowerCase())) return setMsg('Informe um nome que ainda não esteja cadastrado.')
          await db.stores.put({ ...store, name: n, demo: false }); setStore(undefined); setMsg('')
        }}>Salvar loja</button> <button className={btn} onClick={() => setStore(undefined)}>Cancelar</button>
      </div> : <>
        <button className={main} onClick={() => setStore({ id: uid(), name: '', active: true })}>Nova loja</button>
        {stores.map(s => <div key={s.id} className={box}><b>{s.name}</b>{!s.active && ' (inativa)'}<br /><button className={btn} onClick={() => setStore(s)}>Editar</button></div>)}
      </>)}
    </div>
  )
}
