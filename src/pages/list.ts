import { LayoutDashboard, Route, Store, PackageSearch, Camera, History, FileText, Settings, ListChecks } from 'lucide-react'
export const pages = [
  { path: '/', label: 'Início', Icon: LayoutDashboard, stage: 1 },
  { path: '/rota', label: 'Minha rota', Icon: Route, stage: 3 },
  { path: '/visita', label: 'Visita', Icon: Store, stage: 4 },
  { path: '/produtos', label: 'Validades', Icon: PackageSearch, stage: 5 },
  { path: '/abastecer', label: 'Abastecer', Icon: ListChecks, stage: 8 },
  { path: '/fotos', label: 'Fotos', Icon: Camera, stage: 6 },
  { path: '/historico', label: 'Histórico', Icon: History, stage: 8 },
  { path: '/relatorios', label: 'Relatórios', Icon: FileText, stage: 7 },
  { path: '/config', label: 'Ajustes', Icon: Settings, stage: 2 },
]
