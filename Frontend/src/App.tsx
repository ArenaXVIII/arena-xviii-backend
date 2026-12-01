import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { AppLayout } from './components/AppLayout.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { EventsPage } from './pages/EventsPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { UnauthorizedPage } from './pages/UnauthorizedPage.tsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>
    </Routes>
  )
}

export default App
