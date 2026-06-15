#include <algorithm>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <limits>
#include <string>

double readPositive(const std::string& prompt) {
    double value = 0.0;
    while (true) {
        std::cout << prompt;
        if (std::cin >> value && value > 0.0) return value;
        std::cout << "Please enter a positive number.\n";
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    }
}

int main() {
    std::cout << "\nSOLAR OPTIX - Residential Solar Calculator\n";
    std::cout << "==========================================\n\n";

    const double monthlyUsage = readPositive("Monthly electricity use (kWh): ");
    const double sunHours = readPositive("Average peak sun hours per day: ");
    const double panelWatts = readPositive("Panel rating (watts): ");
    const double electricityRate = readPositive("Electricity rate ($/kWh): ");
    const double lossPercent = readPositive("Expected system loss (%): ");
    const double roofArea = readPositive("Available roof area (sq ft): ");

    const double lossFactor = std::clamp(1.0 - lossPercent / 100.0, 0.01, 1.0);
    const double dailyUsage = monthlyUsage / 30.0;
    const int panels = std::max(1, static_cast<int>(std::ceil(dailyUsage / ((panelWatts / 1000.0) * sunHours * lossFactor))));
    const double systemKw = panels * panelWatts / 1000.0;
    const double annualGeneration = systemKw * sunHours * 365.0 * lossFactor;
    const double annualSavings = annualGeneration * electricityRate;
    const double installedCost = systemKw * 2400.0;
    const double requiredRoofArea = panels * 21.5;

    std::cout << std::fixed << std::setprecision(1);
    std::cout << "\nRecommended system\n";
    std::cout << "------------------\n";
    std::cout << "Panels:             " << panels << "\n";
    std::cout << "System size:        " << systemKw << " kW\n";
    std::cout << "Annual generation:  " << annualGeneration << " kWh\n";
    std::cout << "Required roof area: " << requiredRoofArea << " sq ft\n";
    std::cout << "Roof fit:           " << (requiredRoofArea <= roofArea ? "YES" : "NO") << "\n";
    std::cout << "Annual savings:     $" << annualSavings << "\n";
    std::cout << "Estimated cost:     $" << installedCost << "\n";
    std::cout << "Simple payback:     " << installedCost / annualSavings << " years\n\n";
    return 0;
}
