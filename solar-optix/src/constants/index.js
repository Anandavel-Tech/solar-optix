// ═══════════════════════════════════════════════════════
//  SOLAR_OPTIX — Application Constants
// ═══════════════════════════════════════════════════════

// ── Solar / Financial ───────────────────────────────────
export const INDIAN_TARIFF     = 8;        // ₹/kWh average residential
export const SOLAR_COST_PER_KW = 50000;    // ₹/kWp installed (2024 India avg)
export const PANEL_WATT        = 400;      // Wp per panel (mono PERC)
export const PANEL_AREA_SQM    = 1.9;      // m² footprint per 400W panel
export const PEAK_SUN_HOURS    = 5.5;      // h/day (India average)
export const SYS_EFF           = 0.80;     // On-grid system efficiency
export const SUBSIDY_RATE      = 0.30;     // PM-KUSUM central subsidy
export const CO2_FACTOR        = 0.82;     // kg CO₂ per kWh (India grid)
export const PANEL_LIFE_YRS    = 25;       // Panel warranty / lifespan
export const FIXED_MONTH_CHARGE = 100;    // ₹/month fixed grid connection charge

// ── Dashboard Tabs ──────────────────────────────────────
export const TABS = ['HOME', 'DESIGN', 'ROOMS', 'LOADS', 'ANALYSIS', 'REPORTS'];

// ── Appliances (Indian residential defaults) ────────────
export const APPLIANCE_LIST = [
  { id: 1,  name: 'LED Lights',       icon: '◈', dW: 10,   units: 10, hrs: 6,   cat: 'lighting'   },
  { id: 2,  name: 'Ceiling Fans',     icon: '⊕', dW: 75,   units: 4,  hrs: 8,   cat: 'cooling'    },
  { id: 3,  name: 'Air Conditioner',  icon: '❄', dW: 1500, units: 1,  hrs: 6,   cat: 'cooling'    },
  { id: 4,  name: 'Refrigerator',     icon: '▣', dW: 150,  units: 1,  hrs: 24,  cat: 'kitchen'    },
  { id: 5,  name: 'Washing Machine',  icon: '◎', dW: 500,  units: 1,  hrs: 1,   cat: 'kitchen'    },
  { id: 6,  name: 'Television',       icon: '▬', dW: 80,   units: 2,  hrs: 5,   cat: 'entertain'  },
  { id: 7,  name: 'EV Car Charger',   icon: '⚡', dW: 7400, units: 0,  hrs: 4,   cat: 'ev'         },
  { id: 8,  name: 'E-Bike Charger',   icon: '⚡', dW: 250,  units: 0,  hrs: 3,   cat: 'ev'         },
  { id: 9,  name: 'Microwave',        icon: '◉', dW: 1200, units: 1,  hrs: 0.5, cat: 'kitchen'    },
  { id: 10, name: 'Water Heater',     icon: '◌', dW: 2000, units: 1,  hrs: 1,   cat: 'kitchen'    },
  { id: 11, name: 'Computer/Laptop',  icon: '▭', dW: 150,  units: 1,  hrs: 6,   cat: 'entertain'  },
  { id: 12, name: 'Water Pump (1HP)', icon: '◐', dW: 750,  units: 1,  hrs: 2,   cat: 'utility'    },
  { id: 13, name: 'Dishwasher',       icon: '◫', dW: 1200, units: 0,  hrs: 1,   cat: 'kitchen'    },
  { id: 14, name: 'Exhaust Fan',      icon: '◬', dW: 35,   units: 2,  hrs: 4,   cat: 'utility'    },
]

// ── Default House Config ────────────────────────────────
export const DEFAULT_HOUSE = {
  length:        12,
  width:         9,
  floorHeight:   3,
  floors:        2,
  roofArea:      80,
  roofType:      'flat',
  bedrooms:      3,
  bathrooms:     2,
  kitchens:      1,
  livingRooms:   1,
  balconies:     1,
  hasGarage:     true,
  garageWidth:   3.5,
  hasStudy:      false,
  hasStoreroom:  true,
  hasPuja:       false,
  hasDining:     false,
  masterBedSize: 'medium',
  acBedrooms:    2,
  kitchenType:   'modular',
  geysers:       2,
  bathType:      'attached',
}

// ── Default Client ──────────────────────────────────────
export const DEFAULT_CLIENT = {
  name:     'ANANDA VEL',
  location: 'Bangalore, KA',
}
