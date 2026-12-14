import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { uid } from '../services/visits'
import { findOnline } from '../services/lookup'
import { Scanner, btn, main, field } from '../components/ui'
export default function RestockPage() {
  const [name, setName] = useState(''), [qty, setQty] = useState(1), [scan, setScan] = useState(false), [msg, setMsg] = useState('')
  const items = useLiveQuery(() => db.restock.toArray()) ?? []
  const products = useLiveQuery(() => db.products.toArray()) ?? []
  const add = async () => {
    if (!name.trim()) return setMsg('Digite o nome do produto.')
    await db.restock.add({ id: uid(), name: name.trim(), quantity: qty || 1, done: false }); setName(''); setQty(1); setMsg('')
  }
  const code = async (c: string) => {
    setScan(false); setMsg('Buscando…')
    const found = products.find(p => p.barcode === c)?.name ?? (await findOnline(c))?.name
    setName(found ?? ''); setMsg(found ? 'Confira a quantidade e toque em Adicionar.' : 'Não encontrei. Digite o nome.')
  }
  return <div className="mx-auto max-w-2xl space-y-3">
    <h1 className="text-2xl font-bold">Abastecer</h1><p role="status">{msg}</p>
    {scan ? <><Scanner onCode={code} onError={m => { setScan(false); setMsg(m) }} /><button className={btn} onClick={() => setScan(false)}>Fechar câmera</button></> : <button className={btn} onClick={() => setScan(true)}>Bipar</button>}
    <input className={field} placeholder="Produto" list="prods" value={name} onChange={e => setName(e.target.value)} />
    <datalist id="prods">{products.map(p => <option key={p.id} value={p.name} />)}</datalist>
    <label className="block">Quantidade<input type="number" min="1" className={field} value={qty || ''} onChange={e => setQty(+e.target.value)} /></label>
    <button className={main} onClick={add}>Adicionar</button>
    <p>{items.filter(i => i.done).length} de {items.length} abastecidos</p>
    {[...items].sort((a, b) => +a.done - +b.done).map(i => <div key={i.id} className="flex items-center gap-3 rounded-xl bg-white p-3">
      <label className="flex flex-1 items-center gap-3"><input type="checkbox" className="h-6 w-6" checked={i.done} onChange={() => db.restock.update(i.id, { done: !i.done })} /><span className={i.done ? 'line-through opacity-50' : ''}>{i.quantity}× {i.name}</span></label>
      <button className={btn} aria-label="Excluir" onClick={() => db.restock.delete(i.id)}>✕</button>
    </div>)}
    {items.some(i => i.done) && <button className={btn} onClick={() => db.restock.bulkDelete(items.filter(i => i.done).map(i => i.id))}>Limpar os concluídos</button>}
  </div>
}
