import { NavLink, Outlet } from 'react-router-dom'
import { pages } from '../pages/list'
export default function Layout() {
  return (
    <div className="min-h-dvh md:flex">
      <nav aria-label="Principal" className="fixed bottom-0 inset-x-0 z-10 grid grid-cols-5 bg-navy md:flex text-white pb-[env(safe-area-inset-bottom)] md:static md:w-60 md:flex-col md:p-3">
        <strong className="hidden md:block px-3 py-4 text-2xl">TradeControl</strong>
        {pages.map(({ path, label, Icon }) => (
          <NavLink key={path} to={path} end className={({ isActive }) =>
            `flex min-w-0 flex-col items-center gap-1 px-3 py-2 text-xs rounded-lg md:flex-row md:gap-3 md:text-base ${isActive ? 'bg-blue' : 'opacity-75 hover:opacity-100'}`}>
            <Icon size={20} />{label}
          </NavLink>
        ))}
      </nav>
      <main className="flex-1 p-4 pb-40 md:p-8"><Outlet /></main>
    </div>
  )
}
