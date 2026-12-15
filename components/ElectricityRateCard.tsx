"use client";

import { useState, useMemo } from "react";
import { BarChart3, Table2, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  ResponsiveContainer,
  LineChart,
  ReferenceLine,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  electricityRates,
  groupRatesByYear,
  calculateYearStats,
  formatRateForDisplay,
  getAvailableYears,
  getMonthName,
  getShortMonthName,
} from "@/data/iligan/electricity";
import { cn } from "@/lib/utils";
import "@/translation/i18n";

type ViewMode = "graph" | "table";

export default function ElectricityRateCard() {
  const { t } = useTranslation("home");
  const [viewMode, setViewMode] = useState<ViewMode>("graph");
  const [selectedYear, setSelectedYear] = useState<number | "all">("all");

  const availableYears = useMemo(() => getAvailableYears(), []);

  // Filter data based on selected year
  const filteredData = useMemo(() => {
    if (selectedYear === "all") {
      return electricityRates;
    }
    const yearRates = groupRatesByYear().get(selectedYear);
    return yearRates || [];
  }, [selectedYear]);

  // Calculate stats for selected year
  const yearStats = useMemo(() => {
    if (selectedYear !== "all") {
      return calculateYearStats(selectedYear);
    }

    if (filteredData.length === 0) return null;

    const sorted = [...filteredData].sort((a, b) => a.rate - b.rate);

    const highest = sorted[sorted.length - 1];
    const lowest = sorted[0];

    const average =
      filteredData.reduce((sum, entry) => sum + entry.rate, 0) /
      filteredData.length;

    return {
      highest: {
        rate: highest.rate,
        month: `${getMonthName(Number(highest.date.split("-")[1]))} ${highest.date.split("-")[0]}`,
      },
      lowest: {
        rate: lowest.rate,
        month: `${getMonthName(Number(lowest.date.split("-")[1]))} ${lowest.date.split("-")[0]}`,
      },
      average,
      yoyChange: null,
    };
  }, [selectedYear, filteredData]);

  return (
    <div className="rounded-2xl border border-blue-100/50 bg-white p-5 shadow-sm md:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800 md:text-lg">
            {t("electricityRateHistory")}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("currentRate")}: {formatRateForDisplay(electricityRates[0].rate)}{" "}
            {t("perKwh")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Year Filter */}
          <select
            value={selectedYear}
            onChange={(e) =>
              setSelectedYear(
                e.target.value === "all" ? "all" : parseInt(e.target.value),
              )
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
            aria-label="Filter by year"
          >
            <option value="all">{t("allYears")}</option>
            {availableYears
              .sort((a, b) => b - a)
              .map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
          </select>

          {/* View Toggle */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={() => setViewMode("graph")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                viewMode === "graph"
                  ? "bg-white text-amber-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
              aria-label={t("showGraph")}
              aria-pressed={viewMode === "graph"}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("showGraph")}</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                viewMode === "table"
                  ? "bg-white text-amber-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
              aria-label={t("showTable")}
              aria-pressed={viewMode === "table"}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("showTable")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-4">
        {viewMode === "graph" ? (
          <GraphView data={filteredData} />
        ) : (
          <TableView
            data={filteredData}
            stats={yearStats}
            selectedYear={selectedYear}
          />
        )}
      </div>
    </div>
  );
}

// Graph View Component
function GraphView({ data }: { data: typeof electricityRates }) {
  const { t } = useTranslation("home");

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No data available for the selected period.
      </div>
    );
  }

  // Sort data chronologically
  const sortedData = [...data]
    .sort((a, b) => {
      const [yearA, monthA] = a.date.split("-").map(Number);
      const [yearB, monthB] = b.date.split("-").map(Number);
      return yearA - yearB || monthA - monthB;
    })
    .map((entry) => {
      const [year, month] = entry.date.split("-").map(Number);

      return {
        ...entry,
        label: `${getShortMonthName(month)} ${year}`,
        fullDate: `${getMonthName(month)} ${year}`,
      };
    });

  const rates = sortedData.map((entry) => entry.rate);
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);

  // Add breathing room to the Y-axis
  const range = maxRate - minRate;
  const padding = range === 0 ? maxRate * 0.05 || 0.5 : range * 0.15;

  return (
    <div className="space-y-3">
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={sortedData}
            margin={{ top: 12, right: 12, bottom: 0, left: 8 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />

            {/* Lowest rate reference */}
            <ReferenceLine
              y={minRate}
              stroke="#0d9488"
              strokeDasharray="5 4"
              strokeWidth={1.5}
              label={{
                value: `Lowest ₱${minRate.toFixed(2)}`,
                position: "insideTopRight",
                fill: "#0f766e",
                fontSize: 10,
              }}
            />

            {/* Highest rate reference */}
            <ReferenceLine
              y={maxRate}
              stroke="#e07878"
              strokeDasharray="5 4"
              strokeWidth={1.5}
              label={{
                value: `Highest ₱${maxRate.toFixed(2)}`,
                position: "insideBottomRight",
                fill: "#c45e5e",
                fontSize: 10,
              }}
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />

            <YAxis
              domain={[Math.max(0, minRate - padding), maxRate + padding]}
              tickFormatter={(value) => `₱${Number(value).toFixed(2)}`}
              tick={{ fontSize: 10, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={65}
            />

            <Tooltip
              cursor={{
                stroke: "#f59e0b",
                strokeDasharray: "4 4",
              }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;

                const entry = payload[0].payload;

                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
                    <p className="text-xs font-medium text-slate-500">
                      {entry.fullDate}
                    </p>

                    <p className="mt-1 text-base font-bold text-amber-600">
                      {formatRateForDisplay(entry.rate)}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      Click the point to view source
                    </p>
                  </div>
                );
              }}
            />

            <Line
              type="linear"
              dataKey="rate"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{
                r: 4,
                fill: "#f59e0b",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: "#f59e0b",
                stroke: "#ffffff",
                strokeWidth: 2,
                cursor: "pointer",
                onClick: (_event, point) => {
                  const entry = sortedData[point.index];

                  if (entry?.link) {
                    window.open(entry.link, "_blank", "noopener,noreferrer");
                  }
                },
              }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <div className="text-slate-500">
          Range: {formatRateForDisplay(minRate)} –{" "}
          {formatRateForDisplay(maxRate)}
        </div>

        <div className="font-medium text-amber-600">{t("perKwh")}</div>
      </div>
    </div>
  );
}

// Table View Component
function TableView({
  data,
  stats,
  selectedYear,
}: {
  data: typeof electricityRates;
  stats: ReturnType<typeof calculateYearStats>;
  selectedYear: number | "all";
}) {
  const { t } = useTranslation("home");

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No data available for the selected period.
      </div>
    );
  }

  // Sort data reverse chronologically for table (newest first)
  const sortedData = [...data].sort((a, b) => {
    const [yearA, monthA] = a.date.split("-").map(Number);
    const [yearB, monthB] = b.date.split("-").map(Number);
    return yearB - yearA || monthB - monthA;
  });

  return (
    <div className="space-y-4">
      {/* Stats Cards (only show for specific year) */}
      {stats && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
            <div className="text-[10px] font-medium text-emerald-700 uppercase">
              {t("highestRate")}
            </div>
            <div className="mt-1 text-lg font-bold text-emerald-900">
              {formatRateForDisplay(stats.highest.rate)}
            </div>
            <div className="mt-0.5 text-[10px] text-emerald-600">
              {stats.highest.month}
            </div>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3">
            <div className="text-[10px] font-medium text-blue-700 uppercase">
              {t("lowestRate")}
            </div>
            <div className="mt-1 text-lg font-bold text-blue-900">
              {formatRateForDisplay(stats.lowest.rate)}
            </div>
            <div className="mt-0.5 text-[10px] text-blue-600">
              {stats.lowest.month}
            </div>
          </div>

          <div className="rounded-lg border border-purple-100 bg-purple-50/50 p-3">
            <div className="text-[10px] font-medium text-purple-700 uppercase">
              {t("averageRate")}
            </div>
            <div className="mt-1 text-lg font-bold text-purple-900">
              {formatRateForDisplay(stats.average)}
            </div>
            <div className="mt-0.5 text-[10px] text-purple-600">
              {selectedYear}
            </div>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
            <div className="text-[10px] font-medium text-slate-700 uppercase">
              {t("yoyChange")}
            </div>
            <div
              className={cn(
                "mt-1 text-lg font-bold",
                stats.yoyChange === null
                  ? "text-slate-500"
                  : stats.yoyChange > 0
                    ? "text-red-600"
                    : "text-green-600",
              )}
            >
              {stats.yoyChange === null
                ? "N/A"
                : `${stats.yoyChange > 0 ? "+" : ""}${stats.yoyChange.toFixed(2)}%`}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-600">
              {selectedYear === "all"
                ? "Select a year to compare"
                : `vs ${selectedYear - 1}`}
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-xs font-semibold text-slate-700 uppercase">
                {t("month")}
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-700 uppercase">
                {t("rate")}
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-700 uppercase">
                {t("reference")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((entry, index) => {
              const [year, month] = entry.date.split("-").map(Number);
              return (
                <tr
                  key={index}
                  className="border-b border-slate-100 transition-colors hover:bg-amber-50/30"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {getMonthName(month)} {year}
                  </td>
                  <td className="px-4 py-3 font-mono text-amber-600">
                    {formatRateForDisplay(entry.rate)}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={entry.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 transition-colors hover:text-blue-700 hover:underline"
                    >
                      <span>{t("viewSource")}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
