export default function DangerBanner({ monitoringState, threshold, clearThreshold }) {
  const stateLabels = {
    SAFE: { label: 'SAFE', bg: 'green-100' },
    DANGER: { label: 'DANGER', bg: 'red-100' },
    UNKNOWN: { label: 'UNKNOWN', bg: 'gray-100' },
    STALE: { label: 'STALE', bg: 'amber-100' },
  }

  const stateInfo = stateLabels[monitoringState] || stateLabels.UNKNOWN

  return (
    <div
      className={`rounded-2xl p-4 mb-6 border border-${stateInfo.bg}-500/20 bg-${stateInfo.bg}-500/5`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1">
          <span className="text-xl">
            {stateInfo.label === 'SAFE' ? '✓' : stateInfo.label === 'DANGER' ? '⚠' : '?'}
          </span>
        </div>
        <div className="flex-1">
          <p className="font-medium text-lg">{stateInfo.label}</p>
          {monitoringState === 'DANGER' && (
            <p className="text-sm text-muted-foreground">
              Reading ≥ {threshold} threshold
            </p>
          )}
        </div>
      </div>
    </div>
  )
}