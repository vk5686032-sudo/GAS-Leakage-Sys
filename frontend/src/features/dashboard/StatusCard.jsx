export default function StatusCard({ title, value, state }) {
  const stateBg = {
    Online: 'green-100',
    Offline: 'red-100',
    Unknown: 'gray-100',
    Safe: 'green-100',
    Danger: 'red-100',
    Stale: 'amber-100',
  }

  const stateKey = Object.keys(stateBg).find((k) => state.includes(k)) || 'Unknown'
  const bg = stateBg[stateKey] || 'gray-100'

  return (
    <div className="rounded-xl bg-card p-4 flex items-start gap-3">
      <div className="w-8 h-8 rounded bg-{bg} flex items-center justify-center flex-shrink-0">
        <span className="text-sm font-bold">!</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm">{value}</p>
      </div>
      <span className="text-xs px-2 rounded bg-{bg}/20 text-{bg}-600">{state}</span>
    </div>
  )
}