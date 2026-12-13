import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import { db } from '../data/db'
import { compress } from '../services/images'
import { Img } from './ui'
import type { Product } from '../domain/models'
const tried = new Set<string>()
async function fetchImage(p: Product) {
  for (const base of ['openfoodfacts', 'openproductsfacts']) {
    const j = await fetch(`https://world.${base}.org/api/v2/product/${p.barcode}.json?fields=image_front_small_url`).then(r => r.json()).catch(() => null)
    const url = j?.product?.image_front_small_url
    if (url) return db.products.update(p.id, { image: await (await fetch(url)).blob() })
  }
}
export default function ProductInfo({ product }: { product: Product }) {
  const svg = useRef<SVGSVGElement>(null), code = product.barcode
  useEffect(() => {
    const opt = { height: 40, width: 1.6, displayValue: false, margin: 8 }
    try { JsBarcode(svg.current, code, { ...opt, format: code.length === 13 ? 'EAN13' : code.length === 8 ? 'EAN8' : 'CODE128' }) } catch { JsBarcode(svg.current, code, { ...opt, format: 'CODE128' }) }
    if (!product.image && navigator.onLine && !tried.has(code)) { tried.add(code); fetchImage(product).catch(() => {}) }
  }, [code, product.image])
  return <div className="flex items-center gap-3">
    <label className="w-20 shrink-0 cursor-pointer text-center text-xs">
      {product.image ? <Img blob={product.image} className="h-20 w-20 rounded-lg object-contain" /> : <span className="grid h-20 place-items-center rounded-lg bg-slate-200">Tirar foto</span>}
      <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; if (f) db.products.update(product.id, { image: await compress(f, 400) }) }} />
    </label>
    <div className="min-w-0"><svg ref={svg} className="max-w-full bg-white" /><p className="text-lg">{code.slice(0, -4)}<b className="text-2xl">{code.slice(-4)}</b></p></div>
  </div>
}
