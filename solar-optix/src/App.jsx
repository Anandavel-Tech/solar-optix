import { useState, useEffect } from 'react'
import Viewport  from './components/Viewport.jsx'
import Panel     from './components/Panel.jsx'
import BlinkDot  from './components/ui/BlinkDot.jsx'
import { calcSolar } from './utils/solarCalc.js'
import { APPLIANCE_LIST, DEFAULT_HOUSE, DEFAULT_CLIENT } from './constants/index.js'

export default function App() {
  // ── State ──────────────────────────────────────────────
  const [house,      setHouse]     = useState(DEFAULT_HOUSE)
  const [appliances, setAppliances] = useState(
    APPLIANCE_LIST.map((a) => ({ ...a, watts: a.dW }))
  )
  const [client, setClient] = useState(DEFAULT_CLIENT)

  // Simulated live HUD metrics
  const [cpu,  setCpu]  = useState(72)
  const [vram, setVram] = useState(4.3)

  useEffect(() => {
    const iv = setInterval(() => {
      setCpu((v)  => Math.max(55, Math.min(94, v + (Math.random() - 0.5) * 5)))
      setVram((v) => Math.max(3.6, Math.min(5.8, v + (Math.random() - 0.5) * 0.08)))
    }, 2200)
    return () => clearInterval(iv)
  }, [])

  // ── Derived ────────────────────────────────────────────
  const result = calcSolar(house, appliances)

  // Vertex count scales with complexity (visual HUD metric)
  const vertices = Math.round(
    48000 +
    result.panels * 2200 +
    house.floors * 9500 +
    (house.hasGarage ? 12000 : 0) +
    house.bedrooms * 3000 +
    house.balconies * 2500
  )

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--col-bg)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ══ TOP STATUS BAR ══════════════════════════════════ */}
      <div
        style={{
          height: 26,
          background: '#030508',
          borderBottom: '1px solid #0a1820',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          flexShrink: 0,
        }}
      >
        {/* Left: branding + project name */}
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <span style={{ fontSize: 9, color: '#00e8d5', letterSpacing: 2, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            SOLAR_OPTIX
          </span>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>v3.0</span>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>
            PROJECT: {(client.name || 'UNNAMED').toUpperCase()} — [ACTIVE]
          </span>
        </div>

        {/* Right: live metrics */}
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>
            CPU:&nbsp;
            <span style={{ color: cpu > 82 ? '#ff6644' : '#00ff88' }}>{Math.round(cpu)}%</span>
          </span>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>
            VRAM:&nbsp;<span style={{ color: '#00e8d5' }}>{vram.toFixed(1)} GB</span>
          </span>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>
            VERTEX:&nbsp;<span style={{ color: '#8ab8c8' }}>{vertices.toLocaleString()}</span>
          </span>
          <span style={{ fontSize: 7, color: '#1a3545', fontFamily: 'var(--font-mono)' }}>
            FLOORS:&nbsp;<span style={{ color: '#ffcc44' }}>{house.floors}</span>
          </span>
          <BlinkDot color="#00ff88" />
          <span style={{ fontSize: 7, color: '#00ff88', fontFamily: 'var(--font-mono)' }}>LIVE</span>
        </div>
      </div>

      {/* ══ MAIN SPLIT LAYOUT ══════════════════════════════ */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left — 3D Viewport */}
        <Viewport
          house={house}
          result={result}
          client={client}
          cpu={cpu}
          vram={vram}
          vertices={vertices}
        />

        {/* Right — Control Panel */}
        <Panel
          house={house}
          setHouse={setHouse}
          appliances={appliances}
          setAppliances={setAppliances}
          result={result}
          client={client}
          setClient={setClient}
        />
      </div>
    </div>
  )
}
