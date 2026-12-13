import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { createBackup, restoreBackup, parseBackup, clearAll } from '../services/backup'
const btn = 'block w-full rounded-xl p-4 text-center font-bold cursor-pointer'
export default function Settings() {
  const last = useLiveQuery(() => db.settings.get('lastBackup'))
  const [usage, setUsage] = useState('indisponível')
  const [msg, setMsg] = useState('')
  const [file, setFile] = useState<string>()
  useEffect(() => { navigator.storage?.estimate().then(e => setUsage(`${((e.usage ?? 0) / 1048576).toFixed(1)} MB`)) }, [msg])
  const run = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); setMsg(ok) } catch (e) { setMsg(`Falhou: ${(e as Error).message}`) }
  }
  const exportFile = () => run(async () => {
    const url = URL.createObjectURL(new Blob([await createBackup()], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `tradecontrol-backup-${new Date().toISOString().slice(0, 10)}.json` })
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    await db.settings.put({ id: 'lastBackup', value: new Date().toISOString() })
  }, 'Backup gerado. Confira a pasta de downloads.')
  const restore = (mode: 'merge' | 'replace') => {
    if (mode === 'replace' && !confirm('Substituir APAGA os dados atuais. Continuar?')) return
    run(async () => { await restoreBackup(file!, mode); setFile(undefined) }, 'Backup restaurado.')
  }
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Ajustes</h1>
      <p>Último backup: {last ? new Date(last.value as string).toLocaleString('pt-BR') : 'nunca'}<br />Espaço usado: {usage}</p>
      <p role="status" className="font-semibold">{msg}</p>
      <button className={`${btn} bg-blue text-white`} onClick={exportFile}>Exportar backup completo</button>
      <label className={`${btn} bg-white`}>Importar backup
        <input type="file" accept=".json,application/json" className="sr-only" onChange={async e => {
          const f = e.target.files?.[0]; e.target.value = ''
          if (f) run(async () => { const t = await f.text(); parseBackup(t); setFile(t) }, 'Arquivo válido. Escolha como restaurar.')
        }} />
      </label>
      {file && <div className="flex gap-2">
        <button className={`${btn} bg-white`} onClick={() => restore('merge')}>Mesclar</button>
        <button className={`${btn} bg-amber-200`} onClick={() => restore('replace')}>Substituir</button>
      </div>}
      <button className={`${btn} text-red-700`} onClick={() => confirm('Apagar todos os dados deste aparelho?') && run(clearAll, 'Dados apagados.')}>Limpar dados</button>
    </div>
  )
}
