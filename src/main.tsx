import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/600.css'
import '@fontsource/barlow/700.css'
import './index.css'
import { removeDemo, migrateCatalog } from './data/db'
removeDemo()
migrateCatalog()
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import { pages } from './pages/list'
import RoutePage from './pages/RoutePage'
import ProductsPage from './pages/ProductsPage'
import PhotosPage from './pages/PhotosPage'
import VisitPage from './pages/VisitPage'
import ReportsPage from './pages/ReportsPage'
import HistoryPage from './pages/HistoryPage'
import RestockPage from './pages/RestockPage'
import Settings from './pages/Settings'
navigator.storage?.persist?.()
createRoot(document.getElementById('root')!).render(
  <HashRouter><Routes><Route element={<Layout />}>
    <Route path="/" element={<Dashboard />} />
    <Route path="/rota" element={<RoutePage />} />
    <Route path="/visita" element={<VisitPage />} />
    <Route path="/produtos" element={<ProductsPage />} />
    <Route path="/fotos" element={<PhotosPage />} />
    <Route path="/relatorios" element={<ReportsPage />} />
    <Route path="/historico" element={<HistoryPage />} />
    <Route path="/abastecer" element={<RestockPage />} />
    <Route path="/config" element={<Settings />} />
    {pages.slice(1).filter(p => !['/config', '/rota', '/visita', '/produtos', '/fotos', '/relatorios', '/historico', '/abastecer'].includes(p.path)).map(p => <Route key={p.path} path={p.path} element={<p><b>{p.label}</b>: esta tela será construída na Etapa {p.stage}.</p>} />)}
  </Route></Routes></HashRouter>,
)
