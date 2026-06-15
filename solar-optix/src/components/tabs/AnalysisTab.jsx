import Section from '../ui/Section.jsx'
import KV from '../ui/KV.jsx'
import Bar from '../ui/Bar.jsx'
import { fmt, fmtL } from '../../utils/solarCalc.js'
import { SYS_EFF } from '../../constants/index.js'

export default function AnalysisTab({ result, house }) {
  const metrics = [
    { l: 'System Efficiency',   v: SYS_EFF * 100,          c: '#00e8d5' },
    { l: 'Roof Utilisation',    v: result.roofUtilPct,      c: result.roofUtilPct > 90 ? '#ff4444' : '#00ff88' },
    { l: 'Energy Independence', v: result.energyIndePct,    c: '#00c8ff' },
    { l: 'Subsidy Applied',     v: 30,                      c: '#ffcc44' },
  ]

  return (
    <div>
      {/* ── Solar Output ── */}
      <Section label="Solar System Output" />
      <KV k="CAPACITY"      v={`${fmt(result.recKW)} kWp`}         c="#00e8d5" />
      <KV k="PANELS"        v={`${result.panels} × 400W`}          c="#00e8d5" />
      <KV k="ROOF NEEDED"   v={`${fmt(result.roofReq, 1)} m²`}     c="#b8d8e8" />
      <KV k="MONTHLY GEN"   v={`${fmt(result.monthGen)} kWh`}      c="#00ff88" />
      <KV k="DAILY LOAD"    v={`${fmt(result.dailyKWh)} kWh`}      c="#b8d8e8" />
      <KV k="MONTHLY LOAD"  v={`${fmt(result.monthlyKWh)} kWh`}    c="#b8d8e8" />
      <KV k="YEARLY LOAD"   v={`${fmt(result.yearlyKWh, 0)} kWh`}  c="#b8d8e8" />

      {/* ── Financial ── */}
      <Section label="Financial Model" accent="#00ff88" />
      <KV k="GROSS COST"    v={fmtL(result.gross)}                          c="#b8d8e8" />
      <KV k="SUBSIDY (30%)" v={`− ${fmtL(result.sub)}`}                    c="#00ff88" />
      <KV k="NET INVEST"    v={fmtL(result.net)}                            c="#ffcc00" />
      <KV k="YEARLY SAV"    v={fmtL(result.yearlySav)}                     c="#00ff88" />
      <KV k="PAYBACK"       v={`${fmt(result.payback, 1)} years`}          c="#00c8ff" />
      <KV k="25-YR RETURN"  v={fmtL(result.lifetimeReturn)}                c="#00e8d5" />

      {/* ── Monthly Savings ── */}
      <Section label="Monthly Savings Analysis" accent="#00c8ff" />
      <KV k="BILL (NO SOLAR)" v={fmtL(result.monthlyBillWithoutSolar)} c="#ff4444" />
      <KV k="BILL (WITH SOLAR)" v={fmtL(result.monthlyBillWithSolar)} c="#00c8ff" />
      <KV k="MONTHLY SAVINGS"   v={fmtL(result.monthlySav)}                    c="#00ff88" />

      {/* ── Roof Warning ── */}
      {!result.roofFits && (
        <div style={{
          margin: '10px 0',
          padding: '8px 10px',
          background: 'rgba(255,68,68,0.06)',
          border: '1px solid rgba(255,68,68,0.3)',
          fontSize: 8,
          color: '#ff8888',
          fontFamily: 'var(--font-mono)',
          lineHeight: 1.6,
        }}>
          ⚠ Roof space insufficient. Panels need {fmt(result.roofReq, 1)} m² but only {house.roofArea} m² available.
          Consider reducing capacity or increasing usable roof area.
        </div>
      )}

      {/* ── Performance Bars ── */}
      <Section label="Performance Metrics" accent="#00c8ff" />
      {metrics.map(({ l, v, c }) => (
        <div key={l} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ fontSize: 8, color: '#1e4060', fontFamily: 'var(--font-mono)' }}>{l}</span>
            <span style={{ fontSize: 8, color: c, fontFamily: 'var(--font-mono)' }}>{fmt(v, 0)}%</span>
          </div>
          <Bar val={v} color={c} />
        </div>
      ))}

      {/* ── Green Impact ── */}
      <Section label="Environmental Impact" accent="#00ff88" />
      <KV k="CO₂ AVOIDED / YR" v={`${fmt(result.co2PerYear, 0)} kg`}   c="#00ff88" />
      <KV k="TREES EQUIV / YR" v={`${result.treesPerYear} trees`}       c="#00ff88" />
      <KV k="25-YR CO₂ SAVED"  v={`${fmt(result.co2Total / 1000, 1)} T`} c="#00ff88" />
    </div>
  )
}
