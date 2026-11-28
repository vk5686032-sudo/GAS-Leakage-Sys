import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <Topbar />
      <Sidebar />
      <div className="ml-64 pt-14 p-6 overflow-auto">
        {children}
      </div>
    </div>
  )
}