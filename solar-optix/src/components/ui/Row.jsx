export default function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
      <div
        style={{
          width: 115,
          fontSize: 9,
          color: '#1e4560',
          fontFamily: 'var(--font-mono)',
          letterSpacing: 0.3,
          flexShrink: 0,
        }}
      >
        {label}
      </div>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  )
}
