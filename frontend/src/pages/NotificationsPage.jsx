import { useState, useEffect } from 'react'
const API = 'http://192.168.0.181:5000/api'

const statusLabels = {
  QUEUED: { label: 'Queued', cls: 'bg-amber-100 text-amber-700' },
  SENT_TO_PROVIDER: { label: 'Sent', cls: 'bg-blue-100 text-blue-700' },
  DELIVERED: { label: 'Delivered', cls: 'bg-green-100 text-green-700' },
  FAILED: { label: 'Failed', cls: 'bg-red-100 text-red-700' },
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const res = await fetch(`${API}/notifications?limit=50`)
      const json = await res.json()
      setNotifications(json.data || [])
    } catch (err) {
      console.error('Failed to load notifications', err)
    }
    setLoading(false)
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading notifications...</p>
  }

  return (
    <main>
      <h1 className="text-2xl font-bold text-primary mb-2">Notification Outcomes</h1>
      <p className="text-muted-foreground mb-6">
        Status of notification attempts for you and your emergency contacts.
      </p>

      {notifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notification attempts recorded yet.</p>
      ) : (
        <div className="rounded-2xl bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">Recipient</th>
                <th className="text-left p-3 font-medium">Channel</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Attempted</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((n) => {
                const s = statusLabels[n.status] || { label: n.status, cls: 'bg-gray-100 text-gray-700' }
                return (
                  <tr key={n._id} className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">
                      {n.recipientType === 'OWNER' ? 'You' : (n.recipientName || n.recipientType)}
                    </td>
                    <td className="p-3">{n.channel}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {n.attemptedAt ? new Date(n.attemptedAt).toLocaleString() : 'N/A'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}