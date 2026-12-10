import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Shell } from './components/AppShell.jsx'
import { ToastStack } from './components/ui.jsx'
import { useApp } from './store.jsx'
import Overview from './pages/Overview.jsx'
import Documents from './pages/Documents.jsx'
import Transactions from './pages/Transactions.jsx'
import Review from './pages/Review.jsx'
import Mileage from './pages/Mileage.jsx'
import Reports from './pages/Reports.jsx'
import Claims from './pages/Claims.jsx'
import Settings from './pages/Settings.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function Toasts() {
  const { toasts, dismissToast } = useApp()
  return <ToastStack toasts={toasts} onDismiss={dismissToast} />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Shell>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/review" element={<Review />} />
          <Route path="/review/:id" element={<Review />} />
          <Route path="/mileage" element={<Mileage />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/claims" element={<Claims />} />
          <Route path="/settings" element={<Navigate to="/settings/business" replace />} />
          <Route path="/settings/:tab" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
      <Toasts />
    </>
  )
}
