export default function Bar({ val, max = 100, color = '#00e8d5' }) {
  const pct = Math.min(100, (val / max) * 100)
  return (
    <div style={{ background: '#030608', height: 3, borderRadius: 1, overflow: 'hidden' }}>
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          boxShadow: `0 0 5px ${color}`,
          transition: 'width 0.7s ease',
        }}
      />
    </div>
  )
}
