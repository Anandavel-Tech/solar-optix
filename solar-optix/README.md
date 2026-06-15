# ☀ SOLAR_OPTIX
### Smart Solar Recommendation System — India

> Professional-grade residential solar planning tool with real-time 3D visualization, energy load analysis, and financial modelling based on Indian standards.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# http://localhost:3000
```

## 🏗 Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
solar-optix/
├── public/
│   └── favicon.svg
├── src/
│   ├── constants/
│   │   └── index.js          # Solar constants, appliance list, default house
│   ├── utils/
│   │   └── solarCalc.js      # Solar calculation engine
│   ├── three/
│   │   └── buildHouse.js     # Three.js dynamic house builder
│   ├── hooks/
│   │   └── useHouseScene.js  # React hook: mounts/unmounts Three.js scene
│   ├── components/
│   │   ├── ui/               # Reusable UI primitives
│   │   │   ├── TabBar.jsx
│   │   │   ├── Row.jsx
│   │   │   ├── NInput.jsx
│   │   │   ├── Toggle.jsx
│   │   │   ├── Section.jsx
│   │   │   ├── KV.jsx
│   │   │   ├── Bar.jsx
│   │   │   ├── BlinkDot.jsx
│   │   │   └── Bracket.jsx
│   │   ├── tabs/             # Dashboard tab panels
│   │   │   ├── HomeTab.jsx
│   │   │   ├── DesignTab.jsx
│   │   │   ├── RoomsTab.jsx
│   │   │   ├── LoadsTab.jsx
│   │   │   ├── AnalysisTab.jsx
│   │   │   └── ReportsTab.jsx
│   │   ├── Viewport.jsx      # Left 3D viewport with HUD overlays
│   │   └── Panel.jsx         # Right control panel shell
│   ├── App.jsx               # Root component + state
│   ├── main.jsx              # React entry point
│   └── index.css             # Global styles
├── index.html
├── vite.config.js
└── package.json
```

---

## ⚡ Features

| Feature | Description |
|---|---|
| **3D House Model** | Fully dynamic Three.js model — floors, rooms, balconies, garage all update live |
| **Energy Calculator** | Realistic Indian appliance loads, daily/monthly/yearly kWh |
| **Solar Sizing** | MNRE-standard calculation: 5.5 peak sun hours, 80% system efficiency |
| **Financial Analysis** | PM-KUSUM 30% subsidy, payback period, 25-year ROI |
| **Room Planner** | Bedrooms, bathrooms, kitchens, living rooms, balconies, study, puja room |
| **CAD Aesthetic** | Dark futuristic UI with HUD overlays, axis indicators, scanline effect |

---

## 🧮 Solar Calculation Formulas

```
Daily Load (kWh)      = Σ (Watts × Units × Hours) ÷ 1000
Solar Capacity (kW)   = Daily kWh ÷ (5.5 peak hrs × 0.80 efficiency)
No. of Panels         = ⌈Capacity × 1000 ÷ 400W⌉
Monthly Generation    = Capacity × 5.5 × 30 × 0.80
Monthly Savings       = min(Generation, Consumption) × ₹8/kWh
Net Cost              = Gross Cost × 0.70  (after 30% PM-KUSUM subsidy)
Payback Period (yrs)  = Net Cost ÷ Annual Savings
```

---

## 🇮🇳 India Solar Standards Used

- Panel wattage: **400 Wp** (Waaree / Adani Solar)
- Peak sun hours: **5.5 h/day** (India average)
- System efficiency: **80%** (on-grid, string inverter)
- Installed cost: **₹50,000/kWp**
- PM-KUSUM subsidy: **30%** of gross cost
- Grid tariff: **₹8/kWh** (average residential)
- CO₂ factor: **0.82 kg/kWh** (India grid)
- Panel area: **1.9 m²** per 400W panel

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| 3D Engine | Three.js r160 |
| Styling | Inline CSS-in-JS with CSS variables |
| Fonts | Share Tech Mono + Rajdhani (Google Fonts) |
| Build | Vite with code splitting (Three.js in separate chunk) |

---

## 📦 Dependencies

```json
{
  "three": "^0.160.0",
  "react": "^18.2.0",
  "react-dom": "^18.2.0"
}
```

---

## 🔮 Roadmap / Future Features

- [ ] Export PDF report (using `jsPDF`)
- [ ] Google Maps API — auto-detect roof area from satellite
- [ ] State-wise DISCOM tariff API integration
- [ ] Battery storage sizing (off-grid option)
- [ ] Installer marketplace / quote requests
- [ ] User auth + saved projects (Supabase/Firebase)
- [ ] Mobile responsive layout

---

## 📄 License

MIT © 2024 SOLAR_OPTIX
