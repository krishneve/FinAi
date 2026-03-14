import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useAuthStore from './store/authStore'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import TransactionsPage from './pages/TransactionsPage'
import ForecastPage from './pages/ForecastPage'
import TipsPage from './pages/TipsPage'
import ProfilePage from './pages/ProfilePage'
import BudgetsPage from './pages/BudgetsPage'
import NotFoundPage from './pages/NotFoundPage'
import Sidebar from './components/Dashboard/Sidebar'

function PrivateLayout({ children }) {
  const { token } = useAuthStore()
  if (!token) return <Navigate to="/login" replace />
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1a1a24', color: '#fff', border: '1px solid #2e2e42' },
          duration: 3000,
        }}
      />
      <Routes>
        <Route path="/login"  element={<AuthPage />} />
        <Route path="/"       element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"    element={<PrivateLayout><DashboardPage /></PrivateLayout>} />
        <Route path="/transactions" element={<PrivateLayout><TransactionsPage /></PrivateLayout>} />
        <Route path="/forecast"     element={<PrivateLayout><ForecastPage /></PrivateLayout>} />
        <Route path="/tips"         element={<PrivateLayout><TipsPage /></PrivateLayout>} />
        <Route path="/budgets"      element={<PrivateLayout><BudgetsPage /></PrivateLayout>} />
        <Route path="/profile"      element={<PrivateLayout><ProfilePage /></PrivateLayout>} />
        <Route path="*"             element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
