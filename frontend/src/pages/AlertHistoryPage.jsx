import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

export default function AlertHistoryPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAlerts()
  }, [])

  const loadAlerts = async () => {
    try {
      const res = await fetch(`${API}/alerts?limit=50`)
      const json = await res.json()
      setAlerts(json.data || [])
    } catch (error) {
      console.error('Failed to load alerts', error)
    }
    setLoading(false)
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading alerts...</p>
  }

  return (
    <main>
      <h1 className="text-2xl font-bold text-primary mb-6">Alert History</h1>
      {alerts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No leakage events recorded yet.</p>
      ) : (
        <div className="rounded-2xl bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Trigger Value</th>
                <th className="text-left p-3 font-medium">Threshold</th>
                <th className="text-left p-3 font-medium">Started</th>
                <th className="text-left p-3 font-medium">Cleared</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a._id} className="border-b hover:bg-muted/50">
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        a.status === 'ACTIVE'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3">{a.triggerValue}</td>
                  <td className="p-3">{a.thresholdValue}</td>
                  <td className="p-3 text-muted-foreground">
                    {a.startedAt ? new Date(a.startedAt).toLocaleString() : 'N/A'}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {a.clearedAt ? new Date(a.clearedAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}