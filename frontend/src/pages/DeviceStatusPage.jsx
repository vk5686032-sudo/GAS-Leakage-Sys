import { useState, useEffect } from 'react'

const API = 'http://192.168.0.181:5000/api'

export default function DeviceStatusPage() {
  const [device, setDevice] = useState({
    status: 'OFFLINE',
    wifiConnected: false,
    sensorStatus: 'UNKNOWN',
    lastSeenAt: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDeviceStatus()
  }, [])

  const loadDeviceStatus = async () => {
    try {
      const res = await fetch(`${API}/device/dashboard`)
      const json = await res.json()
      const d = json.data?.device || {}
      setDevice({
        status: d.status || 'OFFLINE',
        wifiConnected: d.wifiConnected ?? false,
        sensorStatus: d.sensorStatus || 'UNKNOWN',
        lastSeenAt: d.lastSeenAt || null,
      })
    } catch (error) {
      console.error('Failed to load device status', error)
    }
    setLoading(false)
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading device status...</p>
  }

  const online = device.status === 'ONLINE'

  return (
    <main>
      <h1 className="text-2xl font-bold text-primary mb-6">Device Status</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl bg-card p-6">
          <div className={`text-2xl font-bold ${online ? 'text-green-600' : 'text-red-600'}`}>
            {device.status}
          </div>
          <p className="text-muted-foreground mt-1">Device Status</p>
        </div>

        <div className="rounded-xl bg-card p-6">
          <div className={`text-2xl font-bold ${device.wifiConnected ? 'text-green-600' : 'text-red-600'}`}>
            {device.wifiConnected ? 'Connected' : 'Disconnected'}
          </div>
          <p className="text-muted-foreground mt-1">WiFi</p>
        </div>

        <div className="rounded-xl bg-card p-6">
          <div className="text-2xl font-bold text-primary">{device.sensorStatus}</div>
          <p className="text-muted-foreground mt-1">Sensor Status</p>
        </div>

        <div className="rounded-xl bg-card p-6 md:col-span-3">
          <div className="text-lg font-semibold text-primary">
            {device.lastSeenAt ? new Date(device.lastSeenAt).toLocaleString() : 'Never'}
          </div>
          <p className="text-muted-foreground mt-1">Last Seen</p>
        </div>
      </div>
    </main>
  )
}