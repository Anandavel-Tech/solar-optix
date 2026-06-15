import Section from '../ui/Section.jsx'
import Row from '../ui/Row.jsx'
import NInput from '../ui/NInput.jsx'
import Toggle from '../ui/Toggle.jsx'
import KV from '../ui/KV.jsx'
import { inputStyle } from '../ui/NInput.jsx'
import { fmt } from '../../utils/solarCalc.js'

export default function DesignTab({ house, setHouse }) {
  const u = (key) => (val) => setHouse((h) => ({ ...h, [key]: val }))

  return (
    <div>
      {/* ── Structural Dimensions ── */}
      <Section label="Structural Dimensions" />
      <Row label="Length (m)">
        <NInput val={house.length}      set={u('length')}      min={4}   max={60} step={0.5} unit="m"  />
      </Row>
      <Row label="Width (m)">
        <NInput val={house.width}       set={u('width')}       min={4}   max={40} step={0.5} unit="m"  />
      </Row>
      <Row label="Floor Height (m)">
        <NInput val={house.floorHeight} set={u('floorHeight')} min={2.5} max={5}  step={0.1} unit="m"  />
      </Row>
      <Row label="No. of Floors">
        <NInput val={house.floors}      set={u('floors')}      min={1}   max={6}  step={1}              />
      </Row>

      {/* ── Roof ── */}
      <Section label="Roof Configuration" accent="#00c8ff" />
      <Row label="Roof Area (m²)">
        <NInput val={house.roofArea} set={u('roofArea')} min={10} max={600} step={5} unit="m²" />
      </Row>
      <Row label="Roof Type">
        <select
          value={house.roofType || 'flat'}
          onChange={(e) => setHouse((h) => ({ ...h, roofType: e.target.value }))}
          style={{ ...inputStyle, width: '100%' }}
          onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
          onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
        >
          <option value="flat">Flat / RCC Terrace</option>
          <option value="sloped">Sloped RCC</option>
          <option value="metal">Metal Sheet</option>
        </select>
      </Row>

      {/* ── Optional Features ── */}
      <Section label="Optional Features" accent="#ffcc44" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 10 }}>
        <Toggle val={house.hasGarage}    set={u('hasGarage')}    label="Garage / Parking Shed" />
        {house.hasGarage && (
          <Row label="Garage Width">
            <NInput val={house.garageWidth} set={u('garageWidth')} min={2.5} max={6} step={0.5} unit="m" />
          </Row>
        )}
        <Toggle val={house.hasStoreroom} set={u('hasStoreroom')} label="Storeroom / Utility Room" />
      </div>

      {/* ── Computed Metrics ── */}
      <Section label="Computed Metrics" accent="#444" />
      <KV k="Footprint"        v={`${fmt(house.length * house.width, 0)} m²`} />
      <KV k="Total Built-up"   v={`${fmt(house.length * house.width * house.floors, 0)} m²`} />
      <KV k="Total Height"     v={`${fmt(house.floorHeight * house.floors, 1)} m`} />
      <KV k="Volume"           v={`${fmt(house.length * house.width * house.floorHeight * house.floors, 0)} m³`} />
      <KV k="Roof Utilisation" v={`${Math.min(100, Math.round((house.roofArea / (house.length * house.width)) * 100))}%`} />
    </div>
  )
}
