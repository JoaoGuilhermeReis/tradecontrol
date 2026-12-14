export const validEan = (c: string) => /^(\d{8}|\d{12,13})$/.test(c) && [...c].reverse().reduce((s, d, i) => s + +d * (i % 2 ? 3 : 1), 0) % 10 === 0
const norm = (s: string) => s.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
export async function findOnline(code: string, industries: { id: string; name: string }[] = []) {
  for (const base of ['openfoodfacts', 'openproductsfacts', 'openbeautyfacts']) {
    try {
      const j = await (await fetch(`https://world.${base}.org/api/v2/product/${code}.json?fields=product_name_pt,product_name,brands,quantity,image_front_small_url`, { signal: AbortSignal.timeout(6000) })).json()
      const p = j.product, title = p?.product_name_pt || p?.product_name
      if (!title) continue
      const brand = norm(p.brands ?? '')
      const image = p.image_front_small_url ? await fetch(p.image_front_small_url).then(r => r.ok ? r.blob() : undefined).catch(() => undefined) : undefined
      return { name: [title, p.quantity].filter(Boolean).join(' '), industryId: industries.find(i => brand.includes(norm(i.name)))?.id ?? '', image }
    } catch { /* tenta a próxima base */ }
  }
}
