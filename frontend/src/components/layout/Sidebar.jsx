import { NavLink } from 'react-router-dom'
import { Home, LayoutDashboard, Users, Bell, Cpu, ShieldAlert } from 'lucide-react'

const links = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/contacts', label: 'Contacts', Icon: Users },
  { to: '/notifications', label: 'Notifications', Icon: Bell },
  { to: '/device-status', label: 'Device Status', Icon: Cpu },
  { to: '/alert-history', label: 'Alert History', Icon: ShieldAlert },
]

export default function Sidebar() {
  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border p-4 flex flex-col gap-2 z-30">
      {links.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'
            }`
          }
        >
          <Icon className="h-5 w-5 flex-shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}