export default function KV({ k, v, c }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '4px 0',
        borderBottom: '1px solid #070c12',
      }}
    >
      <span
        style={{
          fontSize: 8,
          color: '#1e4060',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {k}
      </span>
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: c || '#b8d8e8',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {v}
      </span>
    </div>
  )
}
