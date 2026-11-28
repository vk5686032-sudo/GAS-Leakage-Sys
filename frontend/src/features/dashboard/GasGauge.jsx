export default function GasGauge({ reading, monitoringState }) {
  const gaugeValue = reading?.value ?? 0
  const gaugeUnit = reading?.unit ?? 'adc'

  const stateColors = {
    SAFE: 'green',
    DANGER: 'red',
    UNKNOWN: 'gray',
    STALE: 'amber',
  }

  const color = stateColors[monitoringState] || 'gray'

  return (
    <div className="rounded-2xl bg-card p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20 filter:brightness-120"
      >
        <div
          className={`absolute inset-0 rounded-2xl ${color}-500/20`}
        />
      </div>

      <div className="relative z-10">
        <div className="text-center">
          <p className="text-3xl font-bold text-primary">
            {gaugeValue !== null ? gaugeValue : '--'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">{gaugeUnit}</p>
        </div>
      </div>
    </div>
  )
}