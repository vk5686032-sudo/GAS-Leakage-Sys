import { useState, useEffect } from 'react'

const API = 'http://192.168.0.181:5000/api'

export default function EmergencyContactsPage() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ slot: 'primary', name: '', mobileNumber: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    try {
      const res = await fetch(`${API}/contacts`)
      const json = await res.json()
      setContacts(json.data || [])
    } catch (err) {
      console.error('Failed to load contacts', err)
    }
    setLoading(false)
  }

  const saveContact = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API}/contacts/${form.slot}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, mobileNumber: form.mobileNumber }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error?.message || 'Failed to save contact')
        return
      }
      setForm({ slot: 'primary', name: '', mobileNumber: '' })
      loadContacts()
    } catch (err) {
      setError('Failed to save contact')
    }
  }

  const removeContact = async (slot) => {
    try {
      await fetch(`${API}/contacts/${slot.toLowerCase()}`, { method: 'DELETE' })
      loadContacts()
    } catch (err) {
      console.error('Failed to delete contact', err)
    }
  }

  return (
    <main>
      <h1 className="text-2xl font-bold text-primary mb-2">Emergency Contacts</h1>
      <p className="text-muted-foreground mb-6">
        Manage the two contacts notified in case of a gas leak.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Add / Update Contact</h2>
          <form onSubmit={saveContact} className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Slot</label>
              <select
                value={form.slot}
                onChange={(e) => setForm({ ...form, slot: e.target.value })}
                className="w-full rounded border p-2 bg-background"
              >
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded border p-2 bg-background"
                placeholder="Contact name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mobile Number</label>
              <input
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                className="w-full rounded border p-2 bg-background"
                placeholder="+911234567890"
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              className="rounded bg-primary px-4 py-2 text-white hover:opacity-90"
            >
              Save Contact
            </button>
          </form>
        </div>

        <div className="rounded-2xl bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Saved Contacts</h2>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No emergency contacts yet.</p>
          ) : (
            <ul className="space-y-3">
              {contacts.map((c) => (
                <li key={c.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.slot} · {c.maskedMobile}
                    </p>
                  </div>
                  <button
                    onClick={() => removeContact(c.slot)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}