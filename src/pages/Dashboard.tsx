import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { dashboard } from '../data/repository'
import { buildAlerts } from '../services/alerts'
export default function Dashboard() {
  const d = useLiveQuery(() => dashboard())
  if (!d) return <p>Carregando…</p>
  const alerts = buildAlerts(d)
  const stats: [string, number, string][] = [
    ['Lojas visitadas no mês', d.visitsMonth, ''], ['Setores concluídos', d.sectorsDone, 'text-green-700'],
    ['Perto de vencer', d.expiring, 'text-amber-600'], ['Vencidos', d.expired, 'text-red-600'],
    ['Fotos registradas', d.photos, ''], ['Ocorrências pendentes', d.issues, ''],
  ]
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl bg-navy p-6 text-white">
        <h1 className="text-3xl font-bold">{d.today ? `Sua rota de hoje é na ${d.today.name}.` : 'Nenhuma loja programada para hoje.'}</h1>
        {d.today?.demo && <p className="mt-1 text-sm opacity-75">Loja de exemplo</p>}
        <Link to="/rota" className="mt-5 block rounded-xl bg-blue py-4 text-center text-lg font-bold">Abrir minha rota</Link>
      </section>
      {alerts.length === 0 ? <p>Sem alertas no momento.</p> : alerts.map(a => (
        <p key={a.text} className={`rounded-lg p-3 font-semibold ${a.level === 'critical' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-900'}`}>{a.text}</p>
      ))}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-slate-200 md:grid-cols-3">
        {stats.map(([label, n, color]) => (
          <div key={label} className="flex flex-col-reverse bg-white p-4">
            <dt className="text-sm">{label}</dt><dd className={`text-4xl font-bold ${color}`}>{n}</dd>
          </div>
        ))}
      </dl>
      <section><h2 className="text-lg font-bold">Próximas lojas</h2>
        {d.next.length ? <ul>{d.next.map(s => <li key={s.id}>{s.name}</li>)}</ul> : <p>Nenhuma outra loja na rota.</p>}
      </section>
    </div>
  )
}
