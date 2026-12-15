import rawElectricityData from "@/public/data/electricity.json";
import {
  ElectricityRateInputSchema,
  type ElectricityRate,
} from "@/validations/electricitySchema";

// Validate and parse the electricity data
export const electricityRates =
  ElectricityRateInputSchema.parse(rawElectricityData);

// Utility: Group rates by year
export function groupRatesByYear(): Map<number, ElectricityRate[]> {
  const grouped = new Map<number, ElectricityRate[]>();

  for (const rate of electricityRates) {
    const year = parseInt(rate.date.split("-")[0]);
    if (!grouped.has(year)) {
      grouped.set(year, []);
    }
    grouped.get(year)!.push(rate);
  }

  // Sort each year's rates by month
  for (const rates of grouped.values()) {
    rates.sort((a, b) => {
      const monthA = parseInt(a.date.split("-")[1]);
      const monthB = parseInt(b.date.split("-")[1]);
      return monthA - monthB;
    });
  }

  return grouped;
}

export interface YearStats {
  highest: { rate: number; month: string; link: string };
  lowest: { rate: number; month: string; link: string };
  average: number;
  yoyChange: number | null;
}

// Utility: Calculate statistics for a specific year
export function calculateYearStats(year: number): YearStats | null {
  const yearRates = groupRatesByYear().get(year);
  if (!yearRates || yearRates.length === 0) return null;

  const rates = yearRates.map((r) => r.rate);
  const highest = Math.max(...rates);
  const lowest = Math.min(...rates);
  const average = rates.reduce((sum, r) => sum + r, 0) / rates.length;

  const highestEntry = yearRates.find((r) => r.rate === highest)!;
  const lowestEntry = yearRates.find((r) => r.rate === lowest)!;

  // Calculate year-over-year change
  let yoyChange: number | null = null;
  const prevYear = year - 1;
  const prevYearRates = groupRatesByYear().get(prevYear);
  if (prevYearRates && prevYearRates.length > 0) {
    const prevAverage =
      prevYearRates.reduce((sum, r) => sum + r.rate, 0) / prevYearRates.length;
    yoyChange = ((average - prevAverage) / prevAverage) * 100;
  }

  return {
    highest: {
      rate: highest,
      month: getMonthName(parseInt(highestEntry.date.split("-")[1])),
      link: highestEntry.link,
    },
    lowest: {
      rate: lowest,
      month: getMonthName(parseInt(lowestEntry.date.split("-")[1])),
      link: lowestEntry.link,
    },
    average,
    yoyChange,
  };
}

// Utility: Format rate for display
export function formatRateForDisplay(rate: number): string {
  return `₱${rate.toFixed(4)}`;
}

// Utility: Get month name from month number (1-12)
export function getMonthName(month: number): string {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[month - 1] || "";
}

// Utility: Get short month name from month number (1-12)
export function getShortMonthName(month: number): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return months[month - 1] || "";
}

// Get available years from the data
export function getAvailableYears(): number[] {
  return Array.from(groupRatesByYear().keys()).sort();
}

// Get the latest rate entry
export function getLatestRate(): ElectricityRate | null {
  if (electricityRates.length === 0) return null;

  // Data is already sorted from newest to oldest in the JSON
  return electricityRates[0];
}
