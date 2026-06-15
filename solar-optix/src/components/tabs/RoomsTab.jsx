import Section from '../ui/Section.jsx'
import Row from '../ui/Row.jsx'
import NInput from '../ui/NInput.jsx'
import Toggle from '../ui/Toggle.jsx'
import KV from '../ui/KV.jsx'
import Bar from '../ui/Bar.jsx'
import { inputStyle } from '../ui/NInput.jsx'

// Approx minimum area per room type (m²)
const ROOM_AREA = {
  bedroom:    14,
  bathroom:    4,
  kitchen:     8,
  livingRoom: 18,
  study:      10,
  storeroom:   5,
  puja:        5,
  dining:     12,
}

export default function RoomsTab({ house, setHouse }) {
  const u = (key) => (val) => setHouse((h) => ({ ...h, [key]: val }))

  const totalRooms =
    house.bedrooms +
    house.bathrooms +
    house.kitchens +
    house.livingRooms +
    (house.hasStudy     ? 1 : 0) +
    (house.hasStoreroom ? 1 : 0) +
    (house.hasPuja      ? 1 : 0) +
    (house.hasDining    ? 1 : 0)

  const minAreaReq =
    house.bedrooms    * ROOM_AREA.bedroom    +
    house.bathrooms   * ROOM_AREA.bathroom   +
    house.kitchens    * ROOM_AREA.kitchen    +
    house.livingRooms * ROOM_AREA.livingRoom +
    (house.hasStudy     ? ROOM_AREA.study     : 0) +
    (house.hasStoreroom ? ROOM_AREA.storeroom : 0) +
    (house.hasPuja      ? ROOM_AREA.puja      : 0) +
    (house.hasDining    ? ROOM_AREA.dining    : 0)

  const builtArea = house.length * house.width * house.floors
  const feasible  = builtArea >= minAreaReq

  return (
    <div>
      {/* ── Feasibility Banner ── */}
      <div
        style={{
          background: '#030810',
          border: `1px solid ${feasible ? '#00e8d522' : '#ff444422'}`,
          padding: 10,
          marginBottom: 10,
        }}
      >
        <div style={{ fontSize: 8, color: '#1a4555', fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
          ROOM FEASIBILITY CHECK
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 9, color: feasible ? '#00ff88' : '#ff6644', fontFamily: 'var(--font-mono)' }}>
            {feasible ? '✓ FITS WITHIN BUILT AREA' : '⚠ INCREASE FLOOR AREA'}
          </span>
          <span style={{ fontSize: 9, color: '#1e4560', fontFamily: 'var(--font-mono)' }}>
            {totalRooms} rooms · ~{Math.round(minAreaReq)} m² req
          </span>
        </div>
        <Bar val={minAreaReq} max={builtArea} color={feasible ? '#00ff88' : '#ff6644'} />
      </div>

      {/* ── Bedrooms ── */}
      <Section label="Bedrooms" accent="#00c8ff" />
      <Row label="No. of Bedrooms">
        <NInput val={house.bedrooms} set={u('bedrooms')} min={0} max={10} />
      </Row>
      <Row label="Master Bed Size">
        <select
          value={house.masterBedSize || 'medium'}
          onChange={(e) => setHouse((h) => ({ ...h, masterBedSize: e.target.value }))}
          style={{ ...inputStyle, width: '100%' }}
          onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
          onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
        >
          <option value="small">Small (10–12 m²)</option>
          <option value="medium">Medium (14–16 m²)</option>
          <option value="large">Large (18–22 m²)</option>
        </select>
      </Row>
      <Row label="AC in Bedrooms">
        <NInput val={house.acBedrooms || 0} set={u('acBedrooms')} min={0} max={Math.max(house.bedrooms, 1)} />
      </Row>

      {/* ── Bathrooms ── */}
      <Section label="Bathrooms / WC" accent="#00a8ff" />
      <Row label="No. of Bathrooms">
        <NInput val={house.bathrooms} set={u('bathrooms')} min={0} max={8} />
      </Row>
      <Row label="Bathroom Type">
        <select
          value={house.bathType || 'attached'}
          onChange={(e) => setHouse((h) => ({ ...h, bathType: e.target.value }))}
          style={{ ...inputStyle, width: '100%' }}
          onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
          onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
        >
          <option value="attached">Attached (Ensuite)</option>
          <option value="common">Common / Shared</option>
          <option value="mixed">Mixed</option>
        </select>
      </Row>
      <Row label="Geysers">
        <NInput val={house.geysers || 1} set={u('geysers')} min={0} max={Math.max(house.bathrooms, 1)} />
      </Row>

      {/* ── Kitchen ── */}
      <Section label="Kitchen" accent="#ffaa22" />
      <Row label="No. of Kitchens">
        <NInput val={house.kitchens} set={u('kitchens')} min={0} max={3} />
      </Row>
      <Row label="Kitchen Type">
        <select
          value={house.kitchenType || 'modular'}
          onChange={(e) => setHouse((h) => ({ ...h, kitchenType: e.target.value }))}
          style={{ ...inputStyle, width: '100%' }}
          onFocus={(e) => (e.target.style.borderColor = '#00e8d5')}
          onBlur={(e)  => (e.target.style.borderColor = '#0d2535')}
        >
          <option value="modular">Modular (High Load)</option>
          <option value="semi">Semi-Modular</option>
          <option value="basic">Basic / Traditional</option>
        </select>
      </Row>

      {/* ── Living Spaces ── */}
      <Section label="Living Spaces" accent="#00ff88" />
      <Row label="Living Rooms">
        <NInput val={house.livingRooms} set={u('livingRooms')} min={0} max={4} />
      </Row>
      <Row label="Balconies">
        <NInput val={house.balconies}   set={u('balconies')}   min={0} max={4} />
      </Row>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
        <Toggle val={house.hasStudy}  set={u('hasStudy')}  label="Study / Home Office"   />
        <Toggle val={house.hasPuja}   set={u('hasPuja')}   label="Puja / Prayer Room"    />
        <Toggle val={house.hasDining} set={u('hasDining')} label="Separate Dining Room"  />
      </div>

      {/* ── Room Summary ── */}
      <Section label="Room Summary" accent="#333" />
      {[
        ['Bedrooms',       house.bedrooms],
        ['Bathrooms',      house.bathrooms],
        ['Kitchens',       house.kitchens],
        ['Living Rooms',   house.livingRooms],
        ['Balconies',      house.balconies],
        ['Study / Office', house.hasStudy     ? 1 : 0],
        ['Storeroom',      house.hasStoreroom ? 1 : 0],
        ['Puja Room',      house.hasPuja      ? 1 : 0],
        ['Dining Room',    house.hasDining    ? 1 : 0],
        ['Total Spaces',   totalRooms,                               '#00e8d5'],
        ['Min Area Req',   `~${Math.round(minAreaReq)} m²`,          feasible ? '#00ff88' : '#ff6644'],
        ['Built-up Area',  `${Math.round(builtArea)} m²`,            feasible ? '#b8d8e8' : '#ff6644'],
      ].map(([k, v, c]) => (
        <KV key={k} k={String(k)} v={String(v)} c={c} />
      ))}
    </div>
  )
}
