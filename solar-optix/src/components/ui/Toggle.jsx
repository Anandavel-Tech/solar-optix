export default function Toggle({ val, set, label }) {
  return (
    <div
      onClick={() => set(!val)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: 28,
          height: 14,
          borderRadius: 7,
          background: val ? '#00e8d533' : '#0a1820',
          border: val ? '1px solid #00e8d5' : '1px solid #0d2535',
          position: 'relative',
          transition: 'all 0.2s',
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            position: 'absolute',
            top: 1,
            left: val ? 15 : 2,
            background: val ? '#00e8d5' : '#1a3545',
            transition: 'left 0.2s',
          }}
        />
      </div>
      <span
        style={{
          fontSize: 9,
          color: val ? '#00e8d5' : '#1a3545',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {label}
      </span>
    </div>
  )
}
