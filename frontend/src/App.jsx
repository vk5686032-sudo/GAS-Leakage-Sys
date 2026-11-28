import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import EmergencyContactsPage from './pages/EmergencyContactsPage'
import NotificationsPage from './pages/NotificationsPage'
import DeviceStatusPage from './pages/DeviceStatusPage'
import AlertHistoryPage from './pages/AlertHistoryPage'
import Layout from './components/layout/AppLayout'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/contacts" element={<EmergencyContactsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/device-status" element={<DeviceStatusPage />} />
          <Route path="/alert-history" element={<AlertHistoryPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App