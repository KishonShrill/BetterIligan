import { Metadata } from "next";
import { barangays } from "@/data/water/barangays";
import { getWaterReports } from "@/data/water/queries";
import { sampleReports } from "@/data/water/sample";
import { summarizeWater } from "@/lib/water/summary";
import WaterClient from "./WaterClient";

export const metadata: Metadata = {
  title: "Water Outage Map",
  description:
    "Which barangays in Iligan City have no water right now, based on reports from residents. Report an outage or say when the water is back.",
};

// Status changes by the minute, so the page is never prerendered.
export const dynamic = "force-dynamic";

export default async function WaterPage({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string }>;
}) {
  const sample =
    process.env.NODE_ENV !== "production" &&
    (await searchParams).sample === "1";
  const now = new Date().getTime();
  const rows = sample ? sampleReports(now) : await getWaterReports(now);

  // Only the summaries go to the browser, never the raw rows.
  return (
    <WaterClient
      barangays={summarizeWater(barangays, rows ?? [], now)}
      failed={rows === null}
      sample={sample}
      now={now}
    />
  );
}
