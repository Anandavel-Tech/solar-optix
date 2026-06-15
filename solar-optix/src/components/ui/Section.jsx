export default function Section({ label, accent = '#00e8d5' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, margin: '14px 0 8px' }}>
      <div style={{ width: 2, height: 11, background: accent, flexShrink: 0 }} />
      <span
        style={{
          fontSize: 8,
          color: accent,
          fontFamily: 'var(--font-mono)',
          letterSpacing: 2,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </span>
      <div
        style={{
          flex: 1,
          height: 1,
          background: `linear-gradient(90deg, ${accent}44, transparent)`,
        }}
      />
    </div>
  )
}
