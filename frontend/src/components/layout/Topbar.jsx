export default function Topbar() {
  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-card border-b border-border px-6 flex items-center justify-between gap-4 z-20">
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold text-primary">Gas Leakage Detection</span>
      </div>
      <div className="hidden md:flex items-center gap-4">
        <span className="text-sm text-muted-foreground">Welcome</span>
      </div>
    </header>
  )
}