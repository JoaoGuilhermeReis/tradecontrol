import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { br, type Report } from './report'
const file = (r: Report, ext: string) => `visita-${r.store.replace(/\W+/g, '-')}-${r.visit.startedAt.slice(0, 10)}.${ext}`
const rows = (r: Report) => r.lots.map(l => ({ Loja: r.store, Setor: l.sector, 'Indústria': l.industry, Produto: l.product, 'Código': l.barcode, Quantidade: l.quantity, Validade: br(l.expiresOn), 'Observações': l.notes ?? '' }))
export function sheet(r: Report, type: 'xlsx' | 'csv') {
  const ws = XLSX.utils.json_to_sheet(rows(r))
  if (type === 'csv') return new File(['\ufeff' + XLSX.utils.sheet_to_csv(ws, { FS: ';' })], file(r, type), { type: 'text/csv' })
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Produtos')
  return new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], file(r, type), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}
const dataUrl = (b: Blob) => new Promise<string>((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result as string); f.onerror = no; f.readAsDataURL(b) })
export async function pdf(r: Report, by: 'industry' | 'sector', withPhotos: boolean) {
  const doc = new jsPDF(), time = (d?: string) => d ? new Date(d).toLocaleString('pt-BR') : 'em andamento'
  let y = 16
  const table = (head: string[], body: (string | number)[][]) => { autoTable(doc, { startY: y, head: [head], body, headStyles: { fillColor: [14, 42, 71] } }); y = (doc as any).lastAutoTable.finalY + 8 }
  doc.setFontSize(16).text(`Relatório de visita: ${r.store}`, 14, y); y += 8
  doc.setFontSize(10).text(`Início: ${time(r.visit.startedAt)}   Fim: ${time(r.visit.endedAt)}`, 14, y); y += 6
  table(['Setor', 'Situação', 'Observações'], r.marks.map(m => [m.name, m.status === 'done' ? 'Concluído' : m.status === 'doing' ? 'Em andamento' : 'Pendente', m.notes ?? '']))
  const key = by === 'industry' ? 'industryId' as const : 'sectorId' as const
  for (const g of by === 'industry' ? r.industries : r.sectors) {
    const lots = r.lots.filter(l => l[key] === g.id)
    if (lots.length) table([g.name, by === 'industry' ? 'Setor' : 'Indústria', 'Qtd', 'Validade'], lots.map(l => [l.product, by === 'industry' ? l.sector : l.industry, l.quantity, br(l.expiresOn)]))
  }
  if (r.issues.length) table(['Ocorrência', 'Setor', 'Indústria', 'Descrição', 'Situação'], r.issues.map(i => [i.type, r.name(r.sectors, i.sectorId), r.name(r.industries, i.industryId), i.description, i.status === 'open' ? 'Pendente' : 'Resolvida']))
  if (withPhotos) for (const p of [...r.photos].sort((a, b) => a[key].localeCompare(b[key]))) {
    const src = await dataUrl(p.blob), i = doc.getImageProperties(src), k = Math.min(180 / i.width, 250 / i.height)
    doc.addPage(); doc.text(`${r.name(r.sectors, p.sectorId)} - ${r.name(r.industries, p.industryId)} ${p.notes ?? ''}`, 14, 14)
    doc.addImage(src, 'JPEG', 14, 20, i.width * k, i.height * k)
  }
  return new File([doc.output('blob')], file(r, 'pdf'), { type: 'application/pdf' })
}
