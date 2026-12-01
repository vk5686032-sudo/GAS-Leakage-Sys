import { useState, useEffect } from 'react'
import { API } from '../config/api'

export default function AlertHistoryPage() {
  const [alerts, setAlerts] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sendingTarget, setSendingTarget] = useState(null)
  const [alertFeedback, setAlertFeedback] = useState(null)

  useEffect(() => {
    loadAlerts()
    loadContacts()
  }, [])

  const loadAlerts = async () => {
    try {
      const res = await fetch(`${API}/alerts?limit=50`)
      const json = await res.json()
      setAlerts(json.data || [])
    } catch (error) {
      console.error('Failed to load alerts', error)
    } finally {
      setLoading(false)
    }
  }

  const loadContacts = async () => {
    try {
      const res = await fetch(`${API}/contacts`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error?.message || 'Failed to load emergency contacts.')
      setContacts(json.data || [])
    } catch (error) {
      console.error('Failed to load emergency contacts', error)
    }
  }

  const sendAlert = async (contactId = null) => {
    const target = contactId || 'all'
    const contact = contacts.find((item) => item.id === contactId)
    setSendingTarget(target)
    setAlertFeedback(null)

    try {
      const options = { method: 'POST' }
      if (contactId) {
        options.headers = { 'Content-Type': 'application/json' }
        options.body = JSON.stringify({ contactId })
      }

      const res = await fetch(`${API}/notifications/send-alert`, options)
      const json = await res.json()
      if (!res.ok) {
        throw new Error(json.error?.message || 'Failed to send alert.')
      }

      const { accepted, failed, total } = json.data
      setAlertFeedback({
        type: failed ? 'error' : 'success',
        message: `${contact ? `Alert for ${contact.name}` : 'Alert to all contacts'} accepted by FCM for ${accepted} of ${total} device(s); ${failed} failed.`,
      })
    } catch (error) {
      setAlertFeedback({
        type: 'error',
        message: error.message || 'Failed to send alert.',
      })
    } finally {
      setSendingTarget(null)
    }
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading alerts...</p>
  }

  return (
    <main>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary">Alert History</h1>
        <button
          type="button"
          onClick={() => sendAlert()}
          disabled={sendingTarget !== null}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sendingTarget === 'all' ? 'Sending...' : 'Send to all'}
        </button>
      </div>
      {alertFeedback && (
        <p
          role="status"
          className={`mb-4 text-sm ${alertFeedback.type === 'error' ? 'text-red-700' : 'text-green-700'}`}
        >
          {alertFeedback.message}
        </p>
      )}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-primary">Emergency contacts</h2>
        {contacts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No emergency contacts configured.</p>
        ) : (
          <div className="divide-y rounded-xl bg-card">
            {contacts.map((contact) => (
              <div key={contact.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-primary">{contact.name}</p>
                  <p className="text-sm text-muted-foreground">{contact.mobileNumber}</p>
                  {contact.slot ? <p className="text-xs text-muted-foreground">{contact.slot}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => sendAlert(contact.id)}
                  disabled={sendingTarget !== null}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sendingTarget === contact.id ? 'Sending...' : 'Send alert'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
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