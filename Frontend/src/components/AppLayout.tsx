import { Link, Outlet } from 'react-router-dom'

export function AppLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-container">
          <p className="app-brand">ARENA XVIII</p>
          <nav aria-label="Navegação principal" className="app-nav">
            <Link to="/dashboard">Painel</Link>
            <Link to="/events">Eventos</Link>
          </nav>
        </div>
      </header>

      <main className="app-main">
        <div className="app-container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
