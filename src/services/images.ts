export async function compress(file: Blob, max = 1280) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return new Promise<Blob>((ok, fail) => c.toBlob(b => b ? ok(b) : fail(new Error('imagem')), 'image/jpeg', 0.75))
}
