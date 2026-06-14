import { useEffect, useMemo, useRef, useState } from "react";
import { calculateSolar } from "./solar.js";

const defaults = {
  monthlyUsage: 900,
  sunHours: 5.2,
  panelWatts: 420,
  electricityRate: 0.16,
  systemLoss: 14,
  roofArea: 861,
};
const elevationAngles = [0, -62, -168, -298];

function House({ values }) {
  const [view, setView] = useState({ x: -8, y: 0, zoom: 1 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [interacting, setInteracting] = useState(false);
  const [elevation, setElevation] = useState(0);
  const drag = useRef(null);
  const floors = Math.max(1, Math.min(6, Math.round(values.floors)));
  const houseWidth = Math.max(28, Math.min(62, 30 + values.length * 1.2));
  const houseHeight = Math.max(28, Math.min(64, 20 + floors * values.floorHeight * 3.1));
  const roofScale = Math.max(0.82, Math.min(1.22, values.roofM2 / Math.max(1, values.length * values.width)));
  const garageRatio = Math.max(18, Math.min(48, (values.garageWidth / Math.max(values.length, 1)) * 100));
  const panelCount = Math.max(4, Math.min(20, Math.round(values.roofM2 / 6)));
  const modelStyle = {
    "--house-width": `${houseWidth}%`,
    "--house-height": `${houseHeight}%`,
    "--roof-scale": roofScale,
    "--garage-width": `${garageRatio}%`,
    "--depth-scale": Math.max(0.85, Math.min(1.25, values.width / 9)),
    "--model-depth": `${Math.max(115, Math.min(240, values.width * 17))}px`,
    "--model-transform": `rotateX(${view.x}deg) rotateY(${view.y}deg) scale(${view.zoom})`,
  };
  useEffect(() => {
    if (!autoRotate || interacting) return undefined;
    const timer = setInterval(() => {
      setElevation((current) => {
        const next = (current + 1) % 4;
        setView((viewState) => ({ ...viewState, x: -8, y: elevationAngles[next] }));
        return next;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, [autoRotate, interacting]);
  function startRotate(event) {
    setInteracting(true);
    drag.current = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function rotate(event) {
    if (!drag.current) return;
    const nextY = drag.current.viewY + (event.clientX - drag.current.x) * 0.45;
    const nextX = Math.max(-28, Math.min(18, drag.current.viewX - (event.clientY - drag.current.y) * 0.25));
    setView((current) => ({ ...current, x: nextX, y: nextY }));
  }
  function stopRotate() {
    drag.current = null;
    setInteracting(false);
  }
  function zoom(event) {
    event.preventDefault();
    setView((current) => ({ ...current, zoom: Math.max(0.72, Math.min(1.3, current.zoom - event.deltaY * 0.001)) }));
  }
  function resetView() {
    setElevation(0);
    setView({ x: -8, y: 0, zoom: 1 });
  }
  const elevationNames = ["FRONT", "RIGHT", "REAR", "LEFT"];
  function showElevation(index) {
    setElevation(index);
    setView((current) => ({ ...current, x: -8, y: elevationAngles[index] }));
  }
  return (
    <div className="scene" onPointerDown={startRotate} onPointerMove={rotate} onPointerUp={stopRotate} onPointerCancel={stopRotate} onPointerLeave={stopRotate} onWheel={zoom} onDoubleClick={resetView}>
      <div className="horizon" />
      <div className="ground-grid" />
      <div className="tree tree-left"><i /><b /></div>
      <div className="tree tree-right"><i /><b /></div>
      <div className="house-shadow" style={modelStyle} />
      <div className={`house roof-${values.roofType.toLowerCase().split(" ")[0]}`} style={modelStyle}>
        <div className="solid-shell">
          <div className="side-wall side-left"><div className="side-windows"><i /><i /><i /><i /></div><span>WEST ELEVATION</span></div>
          <div className="side-wall side-right"><div className="side-windows"><i /><i /><i /><i /></div><span>EAST ELEVATION</span></div>
          <div className="rear-wall"><div className="rear-windows"><i /><i /><i /><i /></div><span>REAR ELEVATION</span></div>
          <div className="corner-edge edge-left" /><div className="corner-edge edge-right" />
        </div>
        {values.utilityRoom && <div className="chimney" />}
        <div className="roof-volume">
          <div className="roof"><div className="panels">{Array.from({ length: panelCount }, (_, i) => <i key={i} />)}</div></div>
          <div className="roof-fascia roof-front" /><div className="roof-fascia roof-back" /><div className="roof-fascia roof-left" /><div className="roof-fascia roof-right" />
        </div>
        <div className="floor-stack">
          {Array.from({ length: floors }, (_, floorIndex) => {
            const isGround = floorIndex === floors - 1;
            return <div className={`facade floor-level ${isGround ? "ground-floor" : "upper-floor"}`} key={floorIndex}>
              {isGround && values.garage ? <div className="garage"><i /><i /><i /><i /></div> : <div className="window"><i /><i /></div>}
              <div className="window"><i /><i /></div>
              <div className="window"><i /><i /></div>
              {isGround ? <div className="door"><i /></div> : <div className="window"><i /><i /></div>}
              {!isGround && floorIndex === floors - 2 && <div className="balcony"><span /><span /><span /><span /><span /></div>}
              {isGround && values.utilityRoom && <div className="utility-room">UTILITY</div>}
            </div>;
          })}
        </div>
      </div>
      {values.garage && <><div className="driveway" style={modelStyle} /><div className="car" style={modelStyle}><div className="car-top" /><i /><i /><span /></div></>}
      <div className="axis"><b>X</b><b>Y</b><b>Z</b></div>
      <div className="orbit-help"><b>{autoRotate ? "AUTO ORBIT ACTIVE" : "MANUAL ORBIT"}</b><span>Drag to rotate · Wheel to zoom · Double-click to reset</span></div>
      <div className="elevation-display"><small>ACTIVE ELEVATION</small><strong>{elevationNames[elevation]}</strong><div>{elevationNames.map((name, index) => <button type="button" className={elevation === index ? "active" : ""} onPointerDown={(event) => event.stopPropagation()} onClick={() => showElevation(index)} key={name}>{name}</button>)}</div></div>
      <button className={`auto-rotate ${autoRotate ? "active" : ""}`} type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => setAutoRotate((current) => !current)}>{autoRotate ? "AUTO: ON" : "AUTO: OFF"}</button>
      <button className="reset-view" type="button" onPointerDown={(event) => event.stopPropagation()} onClick={resetView}>RESET VIEW</button>
    </div>
  );
}

function InfoRows({ data }) {
  return <div className="info-rows">{data.map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div>;
}

function Section({ title, tone = "cyan", children }) {
  return <section className={`panel-section ${tone}`}><h3>{title}</h3>{children}</section>;
}

function Control({ label, children }) {
  return <label className="control-row"><span>{label}</span>{children}</label>;
}

function NumberControl({ label, name, value, onChange, unit = "" }) {
  return <Control label={label}><div className="number-control"><input name={name} type="number" value={value} onChange={onChange} /><small>{unit}</small></div></Control>;
}

function SelectControl({ label, name, value, options, onChange }) {
  return <Control label={label}><select name={name} value={value} onChange={onChange || (() => {})}>{options.map((option) => <option key={option}>{option}</option>)}</select></Control>;
}

function ToggleControl({ label, enabled = true, onClick }) {
  return <button type="button" className={`toggle-row ${enabled ? "on" : ""}`} onClick={onClick}><i /><b>{label}</b></button>;
}

function MetricRows({ data }) {
  return <div className="metric-rows">{data.map(([label, value, tone]) => <div key={label}><span>{label}</span><b className={tone || ""}>{value}</b></div>)}</div>;
}

const appliances = [
  ["LED Lights", 10, 10, 6, "0.6", "cyan"],
  ["Ceiling Fans", 75, 4, 8, "2.4", "red"],
  ["Air Conditioner", 1500, 1, 6, "9", "red"],
  ["Refrigerator", 150, 1, 24, "3.6", "red"],
  ["Washing Machine", 500, 1, 1, "0.5", "cyan"],
  ["Television", 80, 2, 5, "0.8", "cyan"],
  ["EV Car Charger", 7400, 0, 4, "0", "muted"],
  ["E-Bike Charger", 250, 0, 3, "0", "muted"],
  ["Microwave", 1200, 1, 0.5, "0.6", "cyan"],
  ["Water Heater", 2000, 1, 1, "2", "red"],
  ["Computer/Laptop", 150, 1, 6, "0.9", "cyan"],
  ["Water Pump (1HP)", 750, 1, 2, "1.5", "red"],
];

function DesignTab({ values, update }) {
  const roofUtilisation = Math.min(100, Math.round(((values.length * values.width * 0.55) / values.roofM2) * 100));
  return <>
    <Section title="Structural Dimensions">
      <NumberControl label="Length (m)" name="length" value={values.length} onChange={update} unit="m" />
      <NumberControl label="Width (m)" name="width" value={values.width} onChange={update} unit="m" />
      <NumberControl label="Floor Height (m)" name="floorHeight" value={values.floorHeight} onChange={update} unit="m" />
      <NumberControl label="No. of Floors" name="floors" value={values.floors} onChange={update} />
    </Section>
    <Section title="Roof Configuration">
      <NumberControl label="Roof Area (m2)" name="roofM2" value={values.roofM2} onChange={update} unit="m2" />
      <SelectControl label="Roof Type" name="roofType" value={values.roofType} onChange={update} options={["Flat / RCC Terrace", "Sloped Roof", "Metal Roof"]} />
    </Section>
    <Section title="Optional Features" tone="orange">
      <ToggleControl label="Garage / Parking Shed" enabled={values.garage} onClick={() => update({ target: { name: "garage", type: "checkbox", checked: !values.garage } })} />
      <NumberControl label="Garage Width" name="garageWidth" value={values.garageWidth} onChange={update} unit="m" />
      <ToggleControl label="Storeroom / Utility Room" enabled={values.utilityRoom} onClick={() => update({ target: { name: "utilityRoom", type: "checkbox", checked: !values.utilityRoom } })} />
    </Section>
    <Section title="Computed Metrics" tone="muted">
      <MetricRows data={[["Footprint", `${Math.round(values.length * values.width)} m2`], ["Total Built-up", `${Math.round(values.length * values.width * values.floors)} m2`], ["Total Height", `${(values.floorHeight * values.floors).toFixed(1)} m`], ["Volume", `${Math.round(values.length * values.width * values.floorHeight * values.floors)} m3`], ["Roof Utilisation", `${roofUtilisation}%`]]} />
    </Section>
  </>;
}

function RoomsTab({ values, update }) {
  return <>
    <div className="feasibility"><small>ROOM FEASIBILITY CHECK</small><b>✓ FITS WITHIN BUILT AREA</b><span>8 rooms · -81 m2 req</span><i /></div>
    <Section title="Bedrooms">
      <NumberControl label="No. of Bedrooms" name="bedrooms" value={values.bedrooms} onChange={update} />
      <SelectControl label="Master Bed Size" value="Medium (14-16 m2)" options={["Medium (14-16 m2)", "Compact (10-12 m2)", "Large (18-22 m2)"]} />
      <NumberControl label="AC in Bedrooms" name="bedroomAc" value={values.bedroomAc} onChange={update} />
    </Section>
    <Section title="Bathrooms / WC">
      <NumberControl label="No. of Bathrooms" name="bathrooms" value={values.bathrooms} onChange={update} />
      <SelectControl label="Bathroom Type" value="Attached (Ensuite)" options={["Attached (Ensuite)", "Shared", "Mixed"]} />
      <NumberControl label="Geysers" name="geysers" value={values.geysers} onChange={update} />
    </Section>
    <Section title="Kitchen" tone="orange">
      <NumberControl label="No. of Kitchens" name="kitchens" value={values.kitchens} onChange={update} />
      <SelectControl label="Kitchen Type" value="Modular (High Load)" options={["Modular (High Load)", "Standard", "Compact"]} />
    </Section>
    <Section title="Living Spaces" tone="green">
      <NumberControl label="Living Rooms" name="livingRooms" value={values.livingRooms} onChange={update} />
      <NumberControl label="Balconies" name="balconies" value={values.balconies} onChange={update} />
      <ToggleControl label="Study / Home Office" enabled={false} /><ToggleControl label="Puja / Prayer Room" enabled={false} /><ToggleControl label="Separate Dining Room" enabled={false} />
    </Section>
    <Section title="Room Summary" tone="muted"><MetricRows data={[["Bedrooms", values.bedrooms], ["Bathrooms", values.bathrooms], ["Kitchens", values.kitchens], ["Living Rooms", values.livingRooms], ["Balconies", values.balconies]]} /></Section>
  </>;
}

function LoadsTab() {
  return <>
    <div className="load-summary"><div><small>TOTAL DAILY LOAD</small><strong>22.2 <i>kWh / day</i></strong></div><div><b>₹5,323 / mo</b><span>665.4 kWh / month</span></div></div>
    <div className="appliance-head"><span>APPLIANCE</span><span>W</span><span>QTY</span><span>HRS</span><span>kWh/d</span></div>
    <div className="appliances">{appliances.map(([name, watts, qty, hrs, daily, tone]) => <div key={name}><b>◉ {name}</b><input value={watts} readOnly /><input value={qty} readOnly /><input value={hrs} readOnly /><strong className={tone}>{daily}</strong></div>)}</div>
  </>;
}

function Progress({ label, value, tone = "cyan" }) {
  return <div className="progress"><div><span>{label}</span><b>{value}%</b></div><i><em className={tone} style={{ width: `${value}%` }} /></i></div>;
}

function AnalysisTab({ result }) {
  return <>
    <Section title="Solar System Output"><MetricRows data={[["CAPACITY", `${result.systemSize.toFixed(1)} kWp`, "cyan"], ["PANELS", `${result.panelCount} × 420W`, "cyan"], ["ROOF NEEDED", `${(result.requiredRoofArea * 0.0929).toFixed(1)} m2`], ["MONTHLY GEN", `${Math.round(result.annualGeneration / 12)} kWh`, "green"], ["DAILY LOAD", "22.2 kWh"], ["MONTHLY LOAD", "665.4 kWh"], ["YEARLY LOAD", "8,096 kWh"]]} /></Section>
    <Section title="Financial Model" tone="green"><MetricRows data={[["GROSS COST", "₹2.75L"], ["SUBSIDY (30%)", "- ₹82,500", "green"], ["NET INVEST", "₹1.93L", "yellow"], ["MONTHLY SAV", "₹5,323", "green"], ["YEARLY SAV", "₹63,878", "green"], ["PAYBACK", "3 years", "blue"], ["25-YR RETURN", "₹14.04L", "cyan"]]} /></Section>
    <Section title="Performance Metrics" tone="blue"><Progress label="System Efficiency" value={80} /><Progress label="Roof Utilisation" value={33} tone="green" /><Progress label="Energy Independence" value={100} tone="blue" /><Progress label="Subsidy Applied" value={30} tone="orange" /></Section>
    <Section title="Environmental Impact" tone="green"><MetricRows data={[["CO2 AVOIDED / YR", "6,638 kg", "green"], ["TREES EQUIV / YR", "316 trees", "green"], ["25-YR CO2 SAVED", "166 T", "green"]]} /></Section>
  </>;
}

export default function App() {
  const [values, setValues] = useState({ ...defaults, length: 12, width: 9, floorHeight: 3, floors: 2, roofM2: 80, roofType: "Flat / RCC Terrace", garage: true, garageWidth: 3.5, utilityRoom: true, bedrooms: 3, bedroomAc: 2, bathrooms: 2, geysers: 2, kitchens: 1, livingRooms: 1, balconies: 1 });
  const [tab, setTab] = useState("HOME");
  const result = useMemo(() => calculateSolar(values), [values]);

  function update(event) {
    const { name, type, checked, value } = event.target;
    setValues((current) => {
      const nextValue = type === "checkbox" ? checked : type === "number" ? Math.max(0.1, Number(value) || 0.1) : value;
      const next = { ...current, [name]: nextValue };
      if (name === "roofM2") next.roofArea = nextValue * 10.7639;
      return next;
    });
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <strong>SOLAR_OPTIX</strong><small>v1.0</small><span>PROJECT: ANANDA VEL - [ACTIVE]</span>
        <div><span>CPU: <b>7%</b></span><span>VRAM: <b>4.2 GB</b></span><span>VERTEX: <b>1,21,380</b></span><span>FLOORS: <b>{Math.round(values.floors)}</b></span><em>LIVE</em></div>
      </header>

      <section className="viewport">
        <div className="project-label"><b>[PROJECT: ANANDA VEL]</b><span>Place: 12, Bangalore KA</span><span>Version: 1.0.44</span></div>
        <div className="view-stats"><span>CPU LOAD: <b>7%</b></span><span>VRAM: <b>4.2 GB</b></span></div>
        <House values={values} />
        <div className="spec-card"><b>BUILDING SPEC</b><span>{Math.round(values.floors)}F · {(values.floorHeight * values.floors).toFixed(1)}m</span><span>{values.bedrooms}BR · {values.bathrooms}BA · {values.kitchens}KT</span><span>{values.livingRooms} living · {values.balconies} Balcony</span><span>{values.garage ? `${values.garageWidth}m Garage · EV` : "No Garage"}</span></div>
        <div className="capacity-card"><small>SOLAR CAPACITY</small><strong>{result.systemSize.toFixed(1)} <i>kWp</i></strong><span>{result.panelCount} panels · ₹1.93L</span></div>
      </section>

      <aside className="dashboard">
        <div className="dash-title"><i /><div><strong>SOLAR_OPTIX: PROJECT DASHBOARD</strong><small>Smart Design · Precise Analysis · Clean Energy</small></div></div>
        <nav>{["HOME", "DESIGN", "ROOMS", "LOADS", "ANALYSIS"].map((name) => <button className={tab === name ? "active" : ""} onClick={() => setTab(name)} key={name}>{name}</button>)}</nav>
        <div className="dash-scroll">
          {tab === "HOME" && <>
            <h2>Client</h2>
            <label>Client Name<input defaultValue="ANANDA VEL" /></label>
            <label>Location<input defaultValue="Bangalore, KA" /></label>
            <h2 className="blue">House Details</h2>
            <InfoRows data={[["TOTAL AREA", `${Math.round(values.length * values.width * values.floors)} sq m`], ["FLOORS", Math.round(values.floors)], ["TOTAL HEIGHT", `${(values.floorHeight * values.floors).toFixed(1)} m`], ["TOTAL ROOMS", values.bedrooms + values.bathrooms + values.kitchens + values.livingRooms], ["ROOF AREA", `${values.roofM2} m2`]]} />
            <h2 className="orange">Electronic Usage</h2>
            <InfoRows data={[["LED LIGHTS", "17 Units"], ["FANS", "5 Units"], ["AC UNITS", "2 (Inverter)"], ["EV / BIKE", "1 Car (EV), 1 Bike"]]} />
            <h2 className="muted">Roof Area</h2>
            <InfoRows data={[["TOTAL ROOF SPACE", `${values.roofM2} m2`], ["USABLE AREA", `${Math.round(values.length * values.width * 0.55)} m2`]]} />
          </>}
          {tab === "DESIGN" && <DesignTab values={values} update={update} />}
          {tab === "ROOMS" && <RoomsTab values={values} update={update} />}
          {tab === "LOADS" && <LoadsTab />}
          {tab === "ANALYSIS" && <AnalysisTab result={result} />}
        </div>
      </aside>

      <footer className="statusbar"><span>+ 4.5 kW</span><span>0 LPS</span><span>25 / 25</span><span>8.9% / 23%</span><em>LIVE COMPUTE</em></footer>
    </main>
  );
}
