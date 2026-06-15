// ═══════════════════════════════════════════════════════
//  SOLAR_OPTIX — Solar Calculation Engine (CORRECTED)
//  All formulas based on MNRE India standards (2024)
// ═══════════════════════════════════════════════════════

import {
  INDIAN_TARIFF,
  SOLAR_COST_PER_KW,
  PANEL_WATT,
  PANEL_AREA_SQM,
  PEAK_SUN_HOURS,
  SYS_EFF,
  SUBSIDY_RATE,
  CO2_FACTOR,
  PANEL_LIFE_YRS,
  FIXED_MONTH_CHARGE,
} from '../constants/index.js'

/**
 * ═══════════════════════════════════════════════════════
 * ELECTRICITY BILL CALCULATION FUNCTION
 * ═══════════════════════════════════════════════════════
 * 
 * TNEB Tariff Slabs (Tamil Nadu):
 * 0-100 kWh:    FREE (₹0/kWh)
 * 101-200 kWh:  ₹2.35/kWh
 * 201-400 kWh:  ₹4.70/kWh
 * 401-500 kWh:  ₹6.30/kWh
 * 501-600 kWh:  ₹8.40/kWh
 * 601-800 kWh:  ₹9.45/kWh
 * 801-1000 kWh: ₹10.50/kWh
 * 1000+ kWh:    ₹11.55/kWh
 * 
 * Fixed Monthly Charge: ₹100
 */
function calculateElectricityBill(monthlyKWh) {
  // ── Input Validation ──────────────────────────────────
  if (!Number.isFinite(monthlyKWh)) {
    console.warn('[BILL] Invalid input:', monthlyKWh)
    return FIXED_MONTH_CHARGE
  }
  
  // Clamp negative values to zero
  const kWh = Math.max(0, monthlyKWh)
  
  // ── Start with fixed monthly charge ───────────────────
  // (Always applies as grid connection charge)
  let bill = FIXED_MONTH_CHARGE
  
  // ── Add consumption charges based on tariff slabs ─────
  if (kWh > 100) {
    // Tier 1: 101-200 kWh @ ₹2.35/kWh
    if (kWh <= 200) {
      const tierKWh = kWh - 100
      bill += tierKWh * 2.35
    }
    // Tier 2: 201-400 kWh @ ₹4.70/kWh
    else if (kWh <= 400) {
      bill += (100 * 2.35)                    // First 100 units of tier 1
      bill += ((kWh - 200) * 4.70)            // Remaining units in tier 2
    }
    // Tier 3: 401-500 kWh @ ₹6.30/kWh
    else if (kWh <= 500) {
      bill += (100 * 2.35)                    // Tier 1
      bill += (200 * 4.70)                    // Tier 2
      bill += ((kWh - 400) * 6.30)            // Tier 3
    }
    // Tier 4: 501-600 kWh @ ₹8.40/kWh
    else if (kWh <= 600) {
      bill += (100 * 2.35)                    // Tier 1
      bill += (200 * 4.70)                    // Tier 2
      bill += (100 * 6.30)                    // Tier 3
      bill += ((kWh - 500) * 8.40)            // Tier 4
    }
    // Tier 5: 601-800 kWh @ ₹9.45/kWh
    else if (kWh <= 800) {
      bill += (100 * 2.35)                    // Tier 1
      bill += (200 * 4.70)                    // Tier 2
      bill += (100 * 6.30)                    // Tier 3
      bill += (100 * 8.40)                    // Tier 4
      bill += ((kWh - 600) * 9.45)            // Tier 5
    }
    // Tier 6: 801-1000 kWh @ ₹10.50/kWh
    else if (kWh <= 1000) {
      bill += (100 * 2.35)                    // Tier 1
      bill += (200 * 4.70)                    // Tier 2
      bill += (100 * 6.30)                    // Tier 3
      bill += (100 * 8.40)                    // Tier 4
      bill += (200 * 9.45)                    // Tier 5
      bill += ((kWh - 800) * 10.50)           // Tier 6
    }
    // Tier 7: 1000+ kWh @ ₹11.55/kWh
    else {
      bill += (100 * 2.35)                    // Tier 1
      bill += (200 * 4.70)                    // Tier 2
      bill += (100 * 6.30)                    // Tier 3
      bill += (100 * 8.40)                    // Tier 4
      bill += (200 * 9.45)                    // Tier 5
      bill += (200 * 10.50)                   // Tier 6
      bill += ((kWh - 1000) * 11.55)          // Tier 7
    }
  }
  
  // ── Final validation ──────────────────────────────────
  if (!Number.isFinite(bill)) {
    console.warn('[BILL] Invalid result:', bill, 'Fixing to fixed charge')
    return FIXED_MONTH_CHARGE
  }
  
  // Ensure bill is not negative
  if (bill < 0) {
    console.warn('[BILL] Negative result:', bill, 'Fixing to fixed charge')
    return FIXED_MONTH_CHARGE
  }
  
  return parseFloat(bill.toFixed(2))
}

/**
 * ═══════════════════════════════════════════════════════
 * SOLAR CALCULATION FUNCTION
 * ═══════════════════════════════════════════════════════
 * Complete solar sizing and financial analysis for Indian homes
 */
export function calcSolar(house, appliances) {
  // ──────────────────────────────────────────────────────
  // STEP 1: Calculate Energy Consumption
  // ──────────────────────────────────────────────────────
  const dailyKWh = appliances.reduce((sum, a) => {
    const applianceDaily = (a.watts * a.units * a.hrs) / 1000
    return sum + applianceDaily
  }, 0)
  
  const monthlyKWh = dailyKWh * 30
  const yearlyKWh = dailyKWh * 365
  
  // ──────────────────────────────────────────────────────
  // STEP 2: Solar System Sizing
  // ──────────────────────────────────────────────────────
  // Formula: Capacity (kW) = Daily Load (kWh) / (Peak Sun Hours × System Efficiency)
  const rawKW = dailyKWh / (PEAK_SUN_HOURS * SYS_EFF)
  const recKW = Math.ceil(rawKW * 2) / 2              // Round to nearest 0.5 kW
  const panels = Math.ceil((recKW * 1000) / PANEL_WATT)
  const roofReq = panels * PANEL_AREA_SQM
  
  // ──────────────────────────────────────────────────────
  // STEP 3: Cost & Subsidy Calculation
  // ──────────────────────────────────────────────────────
  const gross = recKW * SOLAR_COST_PER_KW
  const sub = gross * SUBSIDY_RATE
  const net = gross - sub
  
  // ──────────────────────────────────────────────────────
  // STEP 4: Solar Generation
  // ──────────────────────────────────────────────────────
  // Formula: Monthly Generation = Capacity × Peak Sun Hours × 30 days × System Efficiency
  const monthGen = recKW * PEAK_SUN_HOURS * 30 * SYS_EFF
  
  // ──────────────────────────────────────────────────────
  // STEP 5: Bills & Savings (THE CRITICAL CALCULATION)
  // ──────────────────────────────────────────────────────
  
  // SCENARIO A: Monthly bill WITHOUT solar system
  const monthlyBillWithoutSolar = calculateElectricityBill(monthlyKWh)
  
  // SCENARIO B: Consumption after solar offset
  //   Solar generation reduces consumption hour-for-hour
  //   If solar generates more than consumed, remaining is 0
  const consumptionWithSolar = Math.max(0, monthlyKWh - monthGen)
  
  // SCENARIO C: Monthly bill WITH solar system
  const monthlyBillWithSolar = calculateElectricityBill(consumptionWithSolar)
  
  // SCENARIO D: Monthly savings = Bill reduction
  //   This is the REAL savings from electricity bill reduction
  const monthlySav = monthlyBillWithoutSolar - monthlyBillWithSolar
  const yearlySav = monthlySav * 12
  const payback = yearlySav > 0 ? net / yearlySav : 0
  
  // ──────────────────────────────────────────────────────
  // STEP 6: Environmental Impact
  // ──────────────────────────────────────────────────────
  const co2PerYear = yearlyKWh * CO2_FACTOR
  const co2Total = co2PerYear * PANEL_LIFE_YRS
  const treesPerYear = Math.round(co2PerYear / 21)
  
  // ──────────────────────────────────────────────────────
  // STEP 7: Long-term Financial Return
  // ──────────────────────────────────────────────────────
  const lifetimeReturn = yearlySav * PANEL_LIFE_YRS - net
  
  // ──────────────────────────────────────────────────────
  // STEP 8: System Fit & Efficiency Metrics
  // ──────────────────────────────────────────────────────
  const roofUtilPct = house.roofArea > 0 ? (roofReq / house.roofArea) * 100 : 0
  const roofFits = roofReq <= house.roofArea
  const energyIndePct = monthlyKWh > 0 
    ? Math.min(100, (monthGen / monthlyKWh) * 100)
    : 0
  
  // ──────────────────────────────────────────────────────
  // STEP 9: Appliance Breakdown for Pie Chart
  // ──────────────────────────────────────────────────────
  const breakdown = appliances
    .filter(a => a.units > 0 && a.hrs > 0)
    .map(a => ({
      name: a.name,
      icon: a.icon,
      dailyKWh: (a.watts * a.units * a.hrs) / 1000,
      pct: dailyKWh > 0 
        ? ((a.watts * a.units * a.hrs) / 1000 / dailyKWh) * 100
        : 0,
    }))
    .sort((a, b) => b.dailyKWh - a.dailyKWh)
  
  // ──────────────────────────────────────────────────────
  // CONSOLE LOGGING (for verification)
  // ──────────────────────────────────────────────────────
  console.log('═══════════════════════════════════════════════════════')
  console.log('SOLAR_OPTIX Calculation Report')
  console.log('═══════════════════════════════════════════════════════')
  console.log(`Monthly Consumption: ${monthlyKWh.toFixed(2)} kWh`)
  console.log(`Monthly Solar Generation: ${monthGen.toFixed(2)} kWh`)
  console.log(`---`)
  console.log(`Bill WITHOUT Solar: ₹${monthlyBillWithoutSolar.toFixed(2)}`)
  console.log(`Consumption WITH Solar: ${consumptionWithSolar.toFixed(2)} kWh`)
  console.log(`Bill WITH Solar: ₹${monthlyBillWithSolar.toFixed(2)}`)
  console.log(`---`)
  console.log(`Monthly Savings: ₹${monthlySav.toFixed(2)}`)
  console.log(`Yearly Savings: ₹${yearlySav.toFixed(2)}`)
  console.log(`Payback Period: ${payback.toFixed(2)} years`)
  console.log('═══════════════════════════════════════════════════════')
  
  // ──────────────────────────────────────────────────────
  // Return complete results object
  // ──────────────────────────────────────────────────────
  return {
    // Consumption metrics
    dailyKWh,
    monthlyKWh,
    yearlyKWh,
    
    // Solar system design
    recKW,
    panels,
    roofReq,
    
    // Financial metrics
    gross,
    sub,
    net,
    monthGen,
    monthlySav,      // ← CORRECT: Bill reduction
    yearlySav,
    payback,
    lifetimeReturn,
    monthlyBillWithoutSolar,
    monthlyBillWithSolar,
    
    // Environmental impact
    co2PerYear,
    co2Total,
    treesPerYear,
    
    // System metrics
    roofUtilPct,
    roofFits,
    energyIndePct,
    breakdown,
  }
}

// ── Formatting Helpers ─────────────────────────────────
export const fmt = (n, d = 1) => Number(n.toFixed(d)).toLocaleString('en-IN')
export const fmtL = (n) => {
  const l = n / 100000
  return l >= 1
    ? `₹${fmt(l, 2)}L`
    : `₹${Math.round(n).toLocaleString('en-IN')}`
}
export const fmtKWh = (n) => `${fmt(n)} kWh`
export const fmtKW = (n) => `${fmt(n)} kWp`

// ── Export Bill Calculation ─────────────────────────
export { calculateElectricityBill }
