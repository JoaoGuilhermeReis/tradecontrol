import { useEffect, useState } from 'react'
import { loadReport } from '../services/report'
import { btn } from './ui'
export default function ExportButtons({ visitId, by = 'industry', photos = true }: { visitId: string; by?: 'industry' | 'sector'; photos?: boolean }) {
  const [out, setOut] = useState<{ file: File; url: string }>(), [msg, setMsg] = useState('')
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url) }, [out])
  const make = async (kind: 'pdf' | 'xlsx' | 'csv') => {
    setOut(undefined); setMsg('Gerando…')
    try {
      const r = await loadReport(visitId), m = await import('../services/exports')
      const file = kind === 'pdf' ? await m.pdf(r, by, photos) : m.sheet(r, kind)
      setOut({ file, url: URL.createObjectURL(file) }); setMsg(`Pronto: ${file.name}`)
    } catch (e) { setMsg(`Falha ao gerar: ${(e as Error).message}`) }
  }
  return <div className="space-y-2">
    <div className="flex gap-2">{(['pdf', 'xlsx', 'csv'] as const).map(k => <button key={k} className={btn} onClick={() => make(k)}>{k === 'xlsx' ? 'Excel' : k.toUpperCase()}</button>)}</div>
    <p role="status">{msg}</p>
    {out && <div className="flex gap-2">
      <a className={btn} href={out.url} download={out.file.name}>Baixar</a>
      {navigator.canShare?.({ files: [out.file] }) && <button className={btn} onClick={() => navigator.share({ files: [out.file] }).catch(e => { if (e.name !== 'AbortError') setMsg('Não deu para compartilhar. Use Baixar.') })}>Compartilhar</button>}
    </div>}
  </div>
}
