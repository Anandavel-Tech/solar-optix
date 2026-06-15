import { fmt, fmtL, calculateElectricityBill } from '../../utils/solarCalc.js'
import { INDIAN_TARIFF } from '../../constants/index.js'

export default function LoadsTab({ appliances, setAppliances }) {
  const update = (id, field, val) =>
    setAppliances((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: parseFloat(val) || 0 } : a))
    )

  const dailyKWh = appliances.reduce((s, a) => s + (a.watts * a.units * a.hrs) / 1000, 0)
  const monthlyKWh = dailyKWh * 30
  const monthlyBill = calculateElectricityBill(monthlyKWh)

  return (
    <div>
      {/* ── Live Load Meter ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 7, color: '#1a4555', fontFamily: 'var(--font-mono)', letterSpacing: 1, marginBottom: 2 }}>
            TOTAL DAILY LOAD
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#00e8d5', fontFamily: 'var(--font-mono)', lineHeight: 1 }}>
            {fmt(dailyKWh)}{' '}
            <span style={{ fontSize: 10, color: '#1a4555' }}>kWh / day</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: '#00ff88', fontFamily: 'var(--font-mono)' }}>
            {fmtL(monthlyBill)} / mo
          </div>
          <div style={{ fontSize: 8, color: '#1a4555', fontFamily: 'var(--font-mono)' }}>
            {fmt(monthlyKWh)} kWh / month
          </div>
        </div>
      </div>

      {/* ── Appliance Table ── */}
      <div style={{ overflowY: 'auto', maxHeight: 380 }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 3px' }}>
          <thead>
            <tr>
              {['APPLIANCE', 'W', 'QTY', 'HRS', 'kWh/d'].map((h) => (
                <th
                  key={h}
                  style={{
                    fontSize: 7,
                    color: '#1a3545',
                    fontFamily: 'var(--font-mono)',
                    padding: '2px 3px',
                    textAlign: h === 'APPLIANCE' ? 'left' : 'center',
                    letterSpacing: 0.5,
                    position: 'sticky',
                    top: 0,
                    background: '#030710',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {appliances.map((a) => {
              const d = (a.watts * a.units * a.hrs) / 1000
              return (
                <tr key={a.id}>
                  {/* Name */}
                  <td
                    style={{
                      padding: '3px 4px',
                      background: '#030810',
                      borderRadius: '2px 0 0 2px',
                      borderLeft: `2px solid ${d > 0 ? '#00e8d533' : 'transparent'}`,
                    }}
                  >
                    <span style={{ fontSize: 8, color: d > 0 ? '#8ab8c8' : '#142030', fontFamily: 'var(--font-mono)' }}>
                      {a.icon} {a.name}
                    </span>
                  </td>

                  {/* Watts / Units / Hours */}
                  {[
                    { f: 'watts', v: a.watts, min: 1,   max: 10000, step: 1   },
                    { f: 'units', v: a.units, min: 0,   max: 20,    step: 1   },
                    { f: 'hrs',   v: a.hrs,   min: 0,   max: 24,    step: 0.5 },
                  ].map(({ f, v, min, max, step }) => (
                    <td key={f} style={{ background: '#030810', padding: '3px 2px', textAlign: 'center' }}>
                      <input
                        type="number"
                        value={v}
                        min={min}
                        max={max}
                        step={step}
                        onChange={(e) => update(a.id, f, e.target.value)}
                        style={{
                          width: 40,
                          textAlign: 'center',
                          background: '#020508',
                          border: '1px solid #0d2535',
                          color: '#b8d8e8',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 9,
                          padding: '3px 2px',
                          outline: 'none',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
                        onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
                      />
                    </td>
                  ))}

                  {/* Daily kWh */}
                  <td
                    style={{
                      padding: '3px 4px',
                      background: '#030810',
                      borderRadius: '0 2px 2px 0',
                      textAlign: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: d > 1 ? '#ff6644' : d > 0.1 ? '#00e8d5' : '#1a3545',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {fmt(d, 2)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
