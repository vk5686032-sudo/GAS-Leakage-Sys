import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <main className="max-w-3xl mx-auto text-center">
      <div className="inline-flex rounded-2xl bg-primary px-4 py-2 mb-6">
        <span className="text-lg font-bold text-white">Gas Leakage Detection</span>
      </div>
      <h1 className="text-4xl font-extrabold text-primary mb-6">
        Monitor &amp; Protect Your Home
      </h1>
      <p className="text-lg text-muted-foreground mb-8">
        Real-time gas leakage monitoring and emergency alert system.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="rounded-xl bg-card p-6">
          <div className="text-3xl font-bold text-primary">0</div>
          <p className="text-muted-foreground">Gas Readings</p>
        </div>
        <div className="rounded-xl bg-card p-6">
          <div className="text-3xl font-bold text-primary">0</div>
          <p className="text-muted-foreground">Emergency Contacts</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-primary px-6 py-3 text-white hover:opacity-90 transition-opacity"
        >
          View Dashboard
        </button>
        <button
          onClick={() => navigate('/contacts')}
          className="rounded-lg bg-card px-6 py-3 text-primary hover:bg-muted/50 transition-colors"
        >
          Manage Contacts
        </button>
      </div>
    </main>
  )
}