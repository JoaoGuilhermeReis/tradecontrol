import { useEffect, useRef, useState } from 'react'
export function Img({ blob, className }: { blob: Blob; className: string }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => { const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u) }, [blob])
  return <img src={url} alt="" className={className} />
}
export const btn = 'rounded-lg px-3 py-2 font-semibold bg-slate-200', main = 'w-full rounded-xl bg-blue p-4 font-bold text-white', field = 'w-full rounded-lg border border-slate-300 bg-white p-2'
export function Select({ label, value, options, onChange }: { label: string; value: string; options: { id: string; name: string }[]; onChange: (v: string) => void }) {
  return <select aria-label={label} className={field} value={value} onChange={e => onChange(e.target.value)}><option value="">{label}</option>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
}
export function Scanner({ onCode, onError }: { onCode: (c: string) => void; onError: (m: string) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    let stop = false, stream: MediaStream | undefined, timer = 0, zx: { stop(): void } | undefined
    const found = (c: string) => { if (!stop) { stop = true; navigator.vibrate?.(80); onCode(c) } }
    ;(async () => {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      const v = ref.current
      if (stop || !v) return stream.getTracks().forEach(t => t.stop())
      v.srcObject = stream; await v.play()
      const BD = (window as any).BarcodeDetector
      if (BD && (await BD.getSupportedFormats()).includes('ean_13')) {
        const det = new BD({ formats: ['ean_13', 'ean_8'] })
        timer = window.setInterval(async () => { const r = await det.detect(v).catch(() => []); if (r[0]) found(r[0].rawValue) }, 250)
      } else {
        const { BrowserMultiFormatOneDReader } = await import('@zxing/browser')
        zx = await new BrowserMultiFormatOneDReader().decodeFromVideoElement(v, r => { if (r && /^(\d{8}|\d{13})$/.test(r.getText())) found(r.getText()) })
        if (stop) zx.stop()
      }
    })().catch(() => onError('Não consegui abrir a câmera. Libere a permissão (precisa de HTTPS) ou digite o código.'))
    return () => { stop = true; clearInterval(timer); zx?.stop(); stream?.getTracks().forEach(t => t.stop()) }
  }, [])
  return <video ref={ref} muted playsInline className="w-full rounded-xl bg-black" />
}
