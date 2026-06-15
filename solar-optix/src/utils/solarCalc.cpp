#include <emscripten/emscripten.h>
#include <cmath>
#include <algorithm>

const double FIXED_MONTH_CHARGE = 100.0;

// ═══════════════════════════════════════════════════════
// ELECTRICITY BILL CALCULATION (CORRECTED)
// ═══════════════════════════════════════════════════════
double calculateElectricityBillWasm(double monthlyKWh) {
    if (monthlyKWh < 0) {
        return FIXED_MONTH_CHARGE;
    }
    
    double kWh = monthlyKWh;
    double bill = FIXED_MONTH_CHARGE;
    
    if (kWh > 100) {
        if (kWh <= 200) {
            bill += (kWh - 100) * 2.35;
        }
        else if (kWh <= 400) {
            bill += (100 * 2.35) + ((kWh - 200) * 4.70);
        }
        else if (kWh <= 500) {
            bill += (100 * 2.35) + (200 * 4.70) + ((kWh - 400) * 6.30);
        }
        else if (kWh <= 600) {
            bill += (100 * 2.35) + (200 * 4.70) + (100 * 6.30) + ((kWh - 500) * 8.40);
        }
        else if (kWh <= 800) {
            bill += (100 * 2.35) + (200 * 4.70) + (100 * 6.30) + (100 * 8.40) + ((kWh - 600) * 9.45);
        }
        else if (kWh <= 1000) {
            bill += (100 * 2.35) + (200 * 4.70) + (100 * 6.30) + (100 * 8.40) + (200 * 9.45) + ((kWh - 800) * 10.50);
        }
        else {
            bill += (100 * 2.35) + (200 * 4.70) + (100 * 6.30) + (100 * 8.40) + (200 * 9.45) + (200 * 10.50) + ((kWh - 1000) * 11.55);
        }
    }
    
    return bill;
}

extern "C" {
    // Basic calculator
    EMSCRIPTEN_KEEPALIVE
    double calculateSolarEnergy(double area, double efficiency, double sunlightHours) {
        return area * efficiency * sunlightHours;
    }

    // Complete Advanced Calculator replicating calcSolar.js
    EMSCRIPTEN_KEEPALIVE
    double getRecommendedKW(double dailyKWh, double peakSunHours, double sysEff) {
         double rawKW = dailyKWh / (peakSunHours * sysEff);
         return std::ceil(rawKW * 2.0) / 2.0; 
    }

    EMSCRIPTEN_KEEPALIVE
    int getPanelsRequired(double recKW, double panelWatt) {
         return std::ceil((recKW * 1000.0) / panelWatt);
    }

    EMSCRIPTEN_KEEPALIVE
    double getGrossCost(double recKW, double solarCostPerKw) {
         return recKW * solarCostPerKw;
    }

    EMSCRIPTEN_KEEPALIVE
    double getSubsidy(double grossCost, double subsidyRate) {
         return grossCost * subsidyRate;
    }

    EMSCRIPTEN_KEEPALIVE
    double getMonthlyGeneration(double recKW, double peakSunHours, double sysEff) {
         return recKW * peakSunHours * 30.0 * sysEff;
    }

    // CORRECTED: Calculate savings as difference between bills
    EMSCRIPTEN_KEEPALIVE
    double getMonthlySavings(double monthlyKWh, double monthGen) {
         // Bill without solar
         double billWithoutSolar = calculateElectricityBill(monthlyKWh);
         
         // Consumption reduced by solar generation
         double consumptionWithSolar = std::max(0.0, monthlyKWh - monthGen);
         
         // Bill with solar
         double billWithSolar = calculateElectricityBill(consumptionWithSolar);
         
         // Actual savings = bill reduction
         return billWithoutSolar - billWithSolar;
    }
    
    // Expose bill calculation function
    EMSCRIPTEN_KEEPALIVE
    double calculateElectricityBill(double monthlyKWh) {
         return calculateElectricityBillWasm(monthlyKWh);
    }
}