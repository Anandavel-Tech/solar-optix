#include <iostream>
#include <vector>
#include <string>
#include <cmath>
#include <algorithm>
#include <iomanip>

using namespace std;

// ═══════════════════════════════════════════════════════
//  SOLAR_OPTIX — Application Constants (VERIFIED)
// ═══════════════════════════════════════════════════════

const double INDIAN_TARIFF     = 8.0;        // ₹/kWh average residential
const double SOLAR_COST_PER_KW = 50000.0;    // ₹/kWp installed (2024 India avg)
const double PANEL_WATT        = 400.0;      // Wp per panel (mono PERC)
const double PANEL_AREA_SQM    = 1.9;        // m² footprint per 400W panel
const double PEAK_SUN_HOURS    = 5.5;        // h/day (India average)
const double SYS_EFF           = 0.80;       // On-grid system efficiency
const double SUBSIDY_RATE      = 0.30;       // PM-KUSUM central subsidy
const double CO2_FACTOR        = 0.82;       // kg CO₂ per kWh (India grid)
const double PANEL_LIFE_YRS    = 25.0;       // Panel warranty / lifespan
const double FIXED_MONTH_CHARGE = 100.0;    // ₹/month fixed grid connection charge

struct Appliance {
    int id;
    string name;
    string icon;
    double dW;
    double watts;
    int units;
    double hrs;
    string cat;
};

struct House {
    double length;
    double width;
    double floorHeight;
    int floors;
    double roofArea;
    string roofType;
    int bedrooms;
    int bathrooms;
    int kitchens;
    int livingRooms;
    int balconies;
    bool hasGarage;
    double garageWidth;
};

struct SolarResult {
    double dailyKWh;
    double monthlyKWh;
    double yearlyKWh;
    double recKW;
    int panels;
    double roofReq;
    double gross;
    double sub;
    double net;
    double monthGen;
    double monthlySav;
    double yearlySav;
    double payback;
    double lifetimeReturn;
    double co2PerYear;
    double co2Total;
    int treesPerYear;
    double roofUtilPct;
    bool roofFits;
    double energyIndePct;
    double monthlyBillWithoutSolar;
    double monthlyBillWithSolar;
};

// ═══════════════════════════════════════════════════════
// ELECTRICITY BILL CALCULATION (VERIFIED)
// ═══════════════════════════════════════════════════════
// TNEB Tariff Slabs:
// 0-100 kWh:    FREE (₹0/kWh)
// 101-200 kWh:  ₹2.35/kWh
// 201-400 kWh:  ₹4.70/kWh
// 401-500 kWh:  ₹6.30/kWh
// 501-600 kWh:  ₹8.40/kWh
// 601-800 kWh:  ₹9.45/kWh
// 801-1000 kWh: ₹10.50/kWh
// 1000+ kWh:    ₹11.55/kWh
// Fixed Charge: ₹100/month

double calculateElectricityBill(double monthlyKWh) {
    // Handle invalid input
    if (monthlyKWh < 0 || isnan(monthlyKWh)) {
        return FIXED_MONTH_CHARGE;
    }
    
    double kWh = monthlyKWh;
    double bill = FIXED_MONTH_CHARGE;  // Start with fixed charge
    
    // Calculate consumption-based charges using tariff slabs
    if (kWh > 100) {
        // Tier 1: 101-200 kWh @ ₹2.35/kWh
        if (kWh <= 200) {
            bill += (kWh - 100) * 2.35;
        }
        // Tier 2: 201-400 kWh @ ₹4.70/kWh
        else if (kWh <= 400) {
            bill += (100 * 2.35);
            bill += ((kWh - 200) * 4.70);
        }
        // Tier 3: 401-500 kWh @ ₹6.30/kWh
        else if (kWh <= 500) {
            bill += (100 * 2.35);
            bill += (200 * 4.70);
            bill += ((kWh - 400) * 6.30);
        }
        // Tier 4: 501-600 kWh @ ₹8.40/kWh
        else if (kWh <= 600) {
            bill += (100 * 2.35);
            bill += (200 * 4.70);
            bill += (100 * 6.30);
            bill += ((kWh - 500) * 8.40);
        }
        // Tier 5: 601-800 kWh @ ₹9.45/kWh
        else if (kWh <= 800) {
            bill += (100 * 2.35);
            bill += (200 * 4.70);
            bill += (100 * 6.30);
            bill += (100 * 8.40);
            bill += ((kWh - 600) * 9.45);
        }
        // Tier 6: 801-1000 kWh @ ₹10.50/kWh
        else if (kWh <= 1000) {
            bill += (100 * 2.35);
            bill += (200 * 4.70);
            bill += (100 * 6.30);
            bill += (100 * 8.40);
            bill += (200 * 9.45);
            bill += ((kWh - 800) * 10.50);
        }
        // Tier 7: 1000+ kWh @ ₹11.55/kWh
        else {
            bill += (100 * 2.35);
            bill += (200 * 4.70);
            bill += (100 * 6.30);
            bill += (100 * 8.40);
            bill += (200 * 9.45);
            bill += (200 * 10.50);
            bill += ((kWh - 1000) * 11.55);
        }
    }
    
    return bill;
}

// ═══════════════════════════════════════════════════════
// SOLAR CALCULATION ENGINE (VERIFIED)
// ═══════════════════════════════════════════════════════

SolarResult calcSolar(const House& house, const vector<Appliance>& appliances) {
    SolarResult res;

    // ── Energy Consumption ───────────────────────────────
    res.dailyKWh = 0;
    for (const auto& a : appliances) {
        res.dailyKWh += (a.watts * a.units * a.hrs) / 1000.0;
    }
    res.monthlyKWh = res.dailyKWh * 30.0;
    res.yearlyKWh = res.dailyKWh * 365.0;

    // ── Solar Sizing ─────────────────────────────────────
    double rawKW = res.dailyKWh / (PEAK_SUN_HOURS * SYS_EFF);
    res.recKW = ceil(rawKW * 2.0) / 2.0; 
    res.panels = ceil((res.recKW * 1000.0) / PANEL_WATT);
    res.roofReq = res.panels * PANEL_AREA_SQM;

    // ── Cost & Subsidy ───────────────────────────────────
    res.gross = res.recKW * SOLAR_COST_PER_KW;
    res.sub = res.gross * SUBSIDY_RATE;
    res.net = res.gross - res.sub;

    // ── Generation & Savings ─────────────────────────────
    res.monthGen = res.recKW * PEAK_SUN_HOURS * 30.0 * SYS_EFF;
    
    // CRITICAL: Calculate bills FIRST
    res.monthlyBillWithoutSolar = calculateElectricityBill(res.monthlyKWh);
    
    // Calculate consumption after solar offset
    double consumptionWithSolar = max(0.0, res.monthlyKWh - res.monthGen);
    res.monthlyBillWithSolar = calculateElectricityBill(consumptionWithSolar);
    
    // CRITICAL: Calculate savings as bill difference
    res.monthlySav = res.monthlyBillWithoutSolar - res.monthlyBillWithSolar;
    res.yearlySav = res.monthlySav * 12.0;
    res.payback = res.yearlySav > 0 ? res.net / res.yearlySav : 0;

    // ── Environmental ────────────────────────────────────
    res.co2PerYear = res.yearlyKWh * CO2_FACTOR;
    res.co2Total = res.co2PerYear * PANEL_LIFE_YRS;
    res.treesPerYear = round(res.co2PerYear / 21.0);

    // ── Long-term Return ─────────────────────────────────
    res.lifetimeReturn = res.yearlySav * PANEL_LIFE_YRS - res.net;

    // ── Roof Utilisation ─────────────────────────────────
    res.roofUtilPct = house.roofArea > 0 ? (res.roofReq / house.roofArea) * 100.0 : 0;
    res.roofFits = res.roofReq <= house.roofArea;

    // ── Energy Independence ──────────────────────────────
    res.energyIndePct = res.monthlyKWh > 0 
        ? min(100.0, (res.monthGen / res.monthlyKWh) * 100.0) 
        : 0;

    return res;
}

int main() {
    House defaultHouse = {
        12, 9, 3, 2, 80, "flat", 3, 2, 1, 1, 1, true, 3.5
    };

    vector<Appliance> defaults = {
        {1, "LED Lights", "", 10, 10, 10, 6, "lighting"},
        {2, "Ceiling Fans", "", 75, 75, 4, 8, "cooling"},
        {3, "Air Conditioner", "", 1500, 1500, 1, 6, "cooling"},
        {4, "Refrigerator", "", 150, 150, 1, 24, "kitchen"},
        {5, "Washing Machine", "", 500, 500, 1, 1, "kitchen"},
        {6, "Television", "", 80, 80, 2, 5, "entertain"},
        {7, "EV Car Charger", "", 7400, 7400, 0, 4, "ev"},
        {8, "E-Bike Charger", "", 250, 250, 0, 3, "ev"},
        {9, "Microwave", "", 1200, 1200, 1, 0.5, "kitchen"},
        {10, "Water Heater", "", 2000, 2000, 1, 1, "kitchen"},
        {11, "Computer/Laptop", "", 150, 150, 1, 6, "entertain"},
        {12, "Water Pump (1HP)", "", 750, 750, 1, 2, "utility"},
        {13, "Dishwasher", "", 1200, 1200, 0, 1, "kitchen"},
        {14, "Exhaust Fan", "", 35, 35, 2, 4, "utility"}
    };

    SolarResult res = calcSolar(defaultHouse, defaults);

    cout << "═══════════════════════════════════════════════════════\n";
    cout << " SOLAR_OPTIX — Verified Output (C++ Component)\n";
    cout << "═══════════════════════════════════════════════════════\n";
    cout << fixed << setprecision(2);
    cout << " Daily Consumption:  " << res.dailyKWh << " kWh\n";
    cout << " Monthly Consume:    " << res.monthlyKWh << " kWh\n";
    cout << " Yearly Consume:     " << res.yearlyKWh << " kWh\n";
    cout << " ──────────────────────────────────────────────────────\n";
    cout << " Recommended Size:   " << res.recKW << " kWp\n";
    cout << " Panels Required:    " << res.panels << " units\n";
    cout << " Roof Area Required: " << res.roofReq << " sqm\n";
    cout << " ──────────────────────────────────────────────────────\n";
    cout << " Gross Cost:         ₹" << res.gross << "\n";
    cout << " Subsidy:            ₹" << res.sub << "\n";
    cout << " Net Cost:           ₹" << res.net << "\n";
    cout << " ──────────────────────────────────────────────────────\n";
    cout << " Monthly Generation: " << res.monthGen << " kWh\n";
    cout << " Monthly Savings:    ₹" << res.monthlySav << "\n";
    cout << " Yearly Savings:     ₹" << res.yearlySav << "\n";
    cout << " Payback Period:     " << res.payback << " years\n";
    cout << " Lifetime Return:    ₹" << res.lifetimeReturn << "\n";
    cout << " ──────────────────────────────────────────────────────\n";
    cout << " Energy Independent: " << res.energyIndePct << "%\n";
    cout << " Roof Fits Setup:    " << (res.roofFits ? "Yes" : "No") << "\n";
    cout << " Co2 Saved / Year:   " << res.co2PerYear << " kg\n";
    cout << " Trees equivalent:   " << res.treesPerYear << " trees\n";
    cout << " ──────────────────────────────────────────────────────\n";
    cout << " Monthly Bill (No Solar):   ₹" << res.monthlyBillWithoutSolar << "\n";
    cout << " Monthly Bill (With Solar): ₹" << res.monthlyBillWithSolar << "\n";
    cout << " ══════════════════════════════════════════════════════\n";

    return 0;
}
