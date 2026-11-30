import { useState, useEffect } from 'react'
import GasGauge from '../features/dashboard/GasGauge'
import StatusCard from '../features/dashboard/StatusCard'
import DangerBanner from '../features/dashboard/DangerBanner'

const API = 'http://192.168.0.181:5000/api'

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState({
    latestReading: null,
    monitoringState: 'UNKNOWN',
    device: { status: 'OFFLINE', wifiConnected: false, lastSeenAt: null },
    threshold: 500,
  })
  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const dashRes = await fetch(`${API}/device/dashboard`)
      const dashJson = await dashRes.json()
      const d = dashJson.data || {}
      setDashboard({
        latestReading: d.latestReading || null,
        monitoringState: d.monitoringState || 'UNKNOWN',
        device: d.device || { status: 'OFFLINE', wifiConnected: false, lastSeenAt: null },
        threshold: d.threshold || 500,
      })

      const readRes = await fetch(`${API}/device/readings?limit=10`)
      const readJson = await readRes.json()
      setReadings(readJson.data?.readings || [])
    } catch (error) {
      console.error('Failed to load dashboard data', error)
    }
    setLoading(false)
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading data...</p>
  }

  const latest = dashboard.latestReading
  const gaugeReading = latest ? { value: latest.reading, unit: latest.unit } : null

  return (
    <main>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <GasGauge reading={gaugeReading} monitoringState={dashboard.monitoringState} />
        <DangerBanner monitoringState={dashboard.monitoringState} threshold={dashboard.threshold} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StatusCard
          title="Gas Reading"
          value={latest ? `${latest.reading} ${latest.unit}` : 'No reading'}
          state={dashboard.monitoringState}
        />
        <StatusCard
          title="Device"
          value={dashboard.device.status}
          state={dashboard.device.status}
        />
        <StatusCard
          title="Last Update"
          value={latest?.receivedAt ? new Date(latest.receivedAt).toLocaleString() : 'Never'}
          state={latest ? 'Online' : 'Unknown'}
        />
        <StatusCard
          title="WiFi"
          value={dashboard.device.wifiConnected ? 'Connected' : 'Disconnected'}
          state={dashboard.device.wifiConnected ? 'Online' : 'Offline'}
        />
      </div>

      <h2 className="text-xl font-bold text-primary mb-4">Recent Readings</h2>
      {readings.length === 0 ? (
        <p className="text-sm text-muted-foreground">No readings recorded yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {readings.map((reading) => (
            <div key={reading._id} className="rounded-xl bg-card p-3 text-sm flex justify-between">
              <span className="font-medium">{reading.reading} {reading.unit}</span>
              <span className="text-muted-foreground">
                {reading.recordedAt ? new Date(reading.recordedAt).toLocaleString() : 'N/A'}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}