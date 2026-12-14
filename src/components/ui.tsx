import { useEffect, useRef, useState } from 'react'
import { validEan } from '../services/lookup'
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
    let last = '', hits = 0
    // só aceita código com dígito verificador certo e lido 3 vezes seguidas
    const found = (c: string) => { if (!validEan(c)) return; hits = c === last ? hits + 1 : 1; last = c; if (!stop && hits >= 3) { stop = true; navigator.vibrate?.(80); onCode(c) } }
    ;(async () => {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } })
      const v = ref.current
      if (stop || !v) return stream.getTracks().forEach(t => t.stop())
      v.srcObject = stream; await v.play()
      const BD = (window as any).BarcodeDetector
      if (BD && (await BD.getSupportedFormats()).includes('ean_13')) {
        const det = new BD({ formats: ['ean_13', 'ean_8'] })
        timer = window.setInterval(async () => { const r = await det.detect(v).catch(() => []); if (r[0]) found(r[0].rawValue) }, 250)
      } else {
        const { BrowserMultiFormatOneDReader } = await import('@zxing/browser')
        const { DecodeHintType, BarcodeFormat } = await import('@zxing/library')
        const hints = new Map([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A]]])
        zx = await new BrowserMultiFormatOneDReader(hints, { delayBetweenScanSuccess: 100 }).decodeFromVideoElement(v, r => { if (r) found(r.getText()) })
        if (stop) zx.stop()
      }
    })().catch(() => onError('Não consegui abrir a câmera. Libere a permissão (precisa de HTTPS) ou digite o código.'))
    return () => { stop = true; clearInterval(timer); zx?.stop(); stream?.getTracks().forEach(t => t.stop()) }
  }, [])
  return <video ref={ref} muted playsInline className="w-full rounded-xl bg-black" />
}
