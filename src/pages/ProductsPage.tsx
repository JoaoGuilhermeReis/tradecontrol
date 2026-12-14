import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { openVisit } from '../services/visits'
import { saveLot, status, getPeriods, type LotForm, type Periods } from '../services/products'
import ProductInfo from '../components/ProductInfo'
import { findOnline, validEan } from '../services/lookup'
import { compress } from '../services/images'
import { Img, Scanner, Select, btn, main, field } from '../components/ui'
export default function ProductsPage() {
  const [form, setForm] = useState<LotForm>()
  const [scan, setScan] = useState(false)
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState({ text: '', industry: '', sector: '', store: '', status: '' })
  const d = useLiveQuery(async () => ({ lots: await db.lots.orderBy('expiresOn').toArray(), products: await db.products.toArray(), stores: await db.stores.toArray(), sectors: await db.sectors.toArray(), industries: await db.industries.toArray(), visit: await openVisit(), periods: await getPeriods() }))
  if (!d) return <p>Carregando…</p>
  const blank: LotForm = { barcode: '', name: '', industryId: '', sectorId: form?.sectorId ?? '', storeId: form?.storeId ?? d.visit?.storeId ?? '', quantity: 1, expiresOn: '', notes: '' }
  const lookup = async (barcode: string, base: LotForm) => {
    const p = d.products.find(x => x.barcode === barcode), changed = barcode !== base.barcode
    setForm({ ...base, barcode, name: p?.name ?? (changed ? '' : base.name), industryId: p?.industryId ?? (changed ? '' : base.industryId), image: p?.image })
    if (p || !validEan(barcode)) return setMsg(barcode.length >= 13 && !validEan(barcode) ? 'Código parece errado, confira os números.' : '')
    setMsg('Buscando na internet…')
    const web = await findOnline(barcode, d.industries)
    setMsg(web ? 'Encontrado. Confira os dados antes de salvar.' : 'Não encontrei. Preencha manualmente.')
    if (web) setForm(cur => cur?.barcode === barcode ? { ...cur, name: cur.name || web.name, industryId: cur.industryId || web.industryId, image: cur.image ?? web.image } : cur)
  }
  const set = (c: Partial<LotForm>) => setForm({ ...form!, ...c })
  const save = async (again: boolean) => {
    try {
      const older = await saveLot(form!, d.visit?.id)
      setMsg(older ? `Salvo. PVPS: há lote vencendo antes (${older.split('-').reverse().join('/')}), puxe para a frente.` : 'Lote salvo.')
      setForm(again ? blank : undefined); setScan(again)
    } catch (e) { setMsg((e as Error).message) }
  }
  const rows = d.lots.map(l => ({ l, p: d.products.find(p => p.id === l.productId)!, s: status(l.expiresOn, d.periods) })).filter(({ l, p, s }) => p &&
    `${p.name} ${p.barcode}`.toLowerCase().includes(q.text.toLowerCase()) && (!q.industry || p.industryId === q.industry) && (!q.sector || l.sectorId === q.sector) && (!q.store || l.storeId === q.store) && (!q.status || s[0] === q.status))
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <p role="status" className="font-semibold">{msg}</p>
      {scan && <><Scanner onCode={c => { setScan(false); lookup(c, form ?? blank) }} onError={m => { setScan(false); setMsg(m) }} /><button className={btn} onClick={() => setScan(false)}>Fechar câmera</button></>}
      {form ? !scan && <div className="space-y-2">
        <input className={field} inputMode="numeric" placeholder="Código de barras" value={form.barcode} onChange={e => lookup(e.target.value, form)} />
        <button className={btn} onClick={() => setScan(true)}>Ler de novo</button>
        {form.image && <Img blob={form.image} className="h-24 w-24 rounded-lg object-contain" />}
        <label className="block">Foto do produto<input type="file" accept="image/*" capture="environment" onChange={async e => { const x = e.target.files?.[0]; if (x) set({ image: await compress(x, 400) }) }} /></label>
        <input className={field} placeholder="Nome do produto" value={form.name} onChange={e => set({ name: e.target.value })} />
        <Select label="Indústria" value={form.industryId} options={d.industries} onChange={industryId => set({ industryId })} />
        <Select label="Setor" value={form.sectorId} options={d.sectors} onChange={sectorId => set({ sectorId })} />
        <Select label="Loja" value={form.storeId} options={d.stores} onChange={storeId => set({ storeId })} />
        <label className="block">Quantidade<input className={field} type="number" min="1" value={form.quantity || ''} onChange={e => set({ quantity: +e.target.value })} /></label>
        <label className="block">Validade<input className={field} type="date" value={form.expiresOn} onChange={e => set({ expiresOn: e.target.value })} /></label>
        <input className={field} placeholder="Observações" value={form.notes} onChange={e => set({ notes: e.target.value })} />
        <button className={main} onClick={() => save(false)}>Salvar lote</button>
        {!form.id && <button className={btn} onClick={() => save(true)}>Salvar e bipar outro</button>} <button className={btn} onClick={() => setForm(undefined)}>Cancelar</button>
      </div> : <>
        <button className={main} onClick={() => { setForm(blank); setScan(true); setMsg('') }}>BIPAR PRODUTO</button>
        <button className={btn} onClick={() => setForm(blank)}>Digitar código</button>
        <input className={field} placeholder="Buscar por nome ou código" value={q.text} onChange={e => setQ({ ...q, text: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <Select label="Todas as indústrias" value={q.industry} options={d.industries} onChange={industry => setQ({ ...q, industry })} />
          <Select label="Todos os setores" value={q.sector} options={d.sectors} onChange={sector => setQ({ ...q, sector })} />
          <Select label="Todas as lojas" value={q.store} options={d.stores} onChange={store => setQ({ ...q, store })} />
          <Select label="Toda validade" value={q.status} options={['Vencido', 'Vence hoje', 'Crítico', 'Atenção', 'Monitorar', 'Normal'].map(n => ({ id: n, name: n }))} onChange={s => setQ({ ...q, status: s })} />
        </div>
        {!rows.length && <p>Nenhum lote encontrado.</p>}
        {rows.map(({ l, p, s }) => <div key={l.id} className="rounded-xl bg-white p-3">
          <ProductInfo product={p} /><b>{p.name}</b> <span className={`rounded px-2 text-sm ${s[1]}`}>{s[0]}</span>
          <p>{l.quantity} un., vence {l.expiresOn.split('-').reverse().join('/')}, {d.stores.find(x => x.id === l.storeId)?.name}</p>
          <button className={btn} onClick={() => setForm({ ...l, notes: l.notes ?? '', barcode: p.barcode, name: p.name, industryId: p.industryId })}>Editar</button> <button className={btn} onClick={() => confirm('Excluir este lote?') && db.lots.delete(l.id)}>Excluir</button>
        </div>)}
        <details><summary>Dias dos alertas</summary><div className="flex gap-2">{['Crítico', 'Atenção', 'Monitorar'].map((n, i) => <label key={n}>{n}<input className={field} type="number" min="1" defaultValue={d.periods[i]} onBlur={e => { const p = [...d.periods] as Periods; p[i] = +e.target.value; if (p[0] > 0 && p[0] < p[1] && p[1] < p[2]) db.settings.put({ id: 'periods', value: p }); else setMsg('Os dias precisam ser crescentes.') }} /></label>)}</div></details>
      </>}
    </div>
  )
}
