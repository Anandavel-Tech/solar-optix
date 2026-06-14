export function calculateSolar({ monthlyUsage, sunHours, panelWatts, electricityRate, systemLoss, roofArea }) {
  const dailyUsage = monthlyUsage / 30;
  const usablePanelKw = (panelWatts / 1000) * sunHours * (1 - systemLoss / 100);
  const panelCount = Math.max(1, Math.ceil(dailyUsage / usablePanelKw));
  const systemSize = (panelCount * panelWatts) / 1000;
  const annualGeneration = systemSize * sunHours * 365 * (1 - systemLoss / 100);
  const annualSavings = annualGeneration * electricityRate;
  const estimatedCost = systemSize * 2400;
  const paybackYears = estimatedCost / annualSavings;
  const requiredRoofArea = panelCount * 21.5;

  return {
    dailyUsage,
    panelCount,
    systemSize,
    annualGeneration,
    annualSavings,
    estimatedCost,
    paybackYears,
    requiredRoofArea,
    roofFit: requiredRoofArea <= roofArea,
    carbonOffset: annualGeneration * 0.000386,
  };
}
