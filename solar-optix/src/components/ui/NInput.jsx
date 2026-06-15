const baseStyle = {
  width: '100%',
  background: '#030710',
  border: '1px solid #0d2535',
  color: '#b8d8e8',
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
  padding: '5px 7px',
  outline: 'none',
  borderRadius: 2,
}

export default function NInput({ val, set, min = 0, max = 100, step = 1, unit = '' }) {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      <input
        type="number"
        value={val}
        min={min}
        max={max}
        step={step}
        onChange={(e) => set(parseFloat(e.target.value) || 0)}
        style={baseStyle}
        onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
        onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
      />
      {unit && (
        <span style={{ fontSize: 8, color: '#1a3545', minWidth: 22 }}>{unit}</span>
      )}
    </div>
  )
}

// Shared input style for text inputs and selects
export const inputStyle = baseStyle
