import { useRef } from 'react'
import Bracket from './ui/Bracket.jsx'
import BlinkDot from './ui/BlinkDot.jsx'
import { useHouseScene } from '../hooks/useHouseScene.js'
import { fmt, fmtL } from '../utils/solarCalc.js'

export default function Viewport({ house, result, client, cpu, vram, vertices }) {
  const mountRef = useRef(null)

  // Mount Three.js scene — rebuilds whenever house or panel count changes
  useHouseScene(mountRef, house, result.panels)

  return (
    <div style={{ flex: '1 1 0', position: 'relative', overflow: 'hidden' }}>
      {/* Three.js Canvas Mount */}
      <div id="3d-viewport" ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* ── HUD: Top-Left ── */}
      <div style={{ position: 'absolute', top: 12, left: 14, zIndex: 10, pointerEvents: 'none' }}>
        <div style={{ fontSize: 8, color: '#00e8d5', letterSpacing: 1.5, marginBottom: 2 }}>
          PROJECT: {(client.name || 'UNNAMED').toUpperCase()}
        </div>
        <div style={{ fontSize: 7, color: '#1a4030' }}>
          Floors: {house.floors}&nbsp;&nbsp;|&nbsp;&nbsp;Height: {fmt(house.floorHeight * house.floors, 1)} m
        </div>
        <div style={{ fontSize: 7, color: '#1a4030' }}>Vertex: {vertices.toLocaleString()}</div>
      </div>

      {/* ── HUD: Top-Center axis labels ── */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          display: 'flex',
          gap: 12,
          pointerEvents: 'none',
        }}
      >
        {[['X', '#ff3355'], ['Y', '#44ff66'], ['Z', '#4466ff']].map(([axis, color]) => (
          <span key={axis} style={{ fontSize: 9, color, opacity: 0.75, fontFamily: 'var(--font-mono)' }}>
            {axis}
          </span>
        ))}
      </div>

      {/* ── HUD: Top-Right ── */}
      <div style={{ position: 'absolute', top: 12, right: 14, zIndex: 10, textAlign: 'right', pointerEvents: 'none' }}>
        <div style={{ fontSize: 7, color: '#1a4030' }}>
          CPU Load:&nbsp;
          <span style={{ color: cpu > 82 ? '#ff6644' : '#00ff88' }}>{Math.round(cpu)}%</span>
        </div>
        <div style={{ fontSize: 7, color: '#1a4030' }}>
          VRAM:&nbsp;
          <span style={{ color: '#00e8d5' }}>{vram.toFixed(1)} GB</span>
        </div>
      </div>

      {/* ── HUD: Bottom-Right — Solar badge ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          zIndex: 10,
          background: 'rgba(3,8,16,0.90)',
          border: '1px solid rgba(0,232,213,0.2)',
          padding: '8px 14px',
          backdropFilter: 'blur(4px)',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontSize: 7, color: '#1a4555', letterSpacing: 1, marginBottom: 2 }}>SOLAR CAPACITY</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#00e8d5', fontFamily: 'var(--font-mono)', lineHeight: 1 }}>
          {fmt(result.recKW)}&nbsp;
          <span style={{ fontSize: 8, color: '#1a4555' }}>kWp</span>
        </div>
        <div style={{ fontSize: 8, color: '#00ff88', marginTop: 2 }}>
          {result.panels} panels&nbsp;·&nbsp;{fmtL(result.net)}
        </div>
      </div>

      {/* ── HUD: Bottom-Left — Building spec ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: 14,
          zIndex: 10,
          background: 'rgba(3,8,16,0.85)',
          border: '1px solid rgba(255,204,68,0.15)',
          padding: '8px 12px',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontSize: 7, color: '#1a4555', letterSpacing: 1, marginBottom: 3 }}>BUILDING SPEC</div>
        {[
          [`${house.floors}F · ${fmt(house.floorHeight * house.floors, 1)} m`, '#ffcc44'],
          [`${house.bedrooms}BR · ${house.bathrooms}BA · ${house.kitchens}KT`, '#8ab8c8'],
          [`${house.livingRooms} Living · ${house.balconies} Balconi${house.balconies === 1 ? 'y' : 'es'}`, '#8ab8c8'],
          [house.hasGarage ? '⚡ Garage + EV' : 'No Garage', '#1a4555'],
        ].map(([text, color]) => (
          <div key={text} style={{ fontSize: 8, color, fontFamily: 'var(--font-mono)' }}>{text}</div>
        ))}
      </div>

      {/* ── Scanline Overlay ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.055) 2px, rgba(0,0,0,0.055) 4px)',
          pointerEvents: 'none',
          zIndex: 5,
        }}
      />

      {/* ── Corner Brackets ── */}
      <Bracket pos="tl" />
      <Bracket pos="tr" />
      <Bracket pos="bl" />
      <Bracket pos="br" />
    </div>
  )
}
