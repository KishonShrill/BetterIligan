import { CircleHelp, Droplets, DropletOff, Gauge } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WaterStatus } from "@/validations/waterSchema";

type Meta = { icon: LucideIcon; badge: string; pin: string; fill: string };

// Every status has its own icon and words, so colour is never the only sign.
export const STATUS_META: Record<WaterStatus | "none", Meta> = {
  no_water: {
    icon: DropletOff,
    badge: "border-red-200 bg-red-50 text-red-800",
    pin: "bg-red-700 text-white",
    fill: "#b91c1c",
  },
  low_pressure: {
    icon: Gauge,
    badge: "border-amber-200 bg-amber-50 text-amber-900",
    pin: "bg-amber-400 text-slate-900",
    fill: "#f59e0b",
  },
  water_back: {
    icon: Droplets,
    badge: "border-blue-200 bg-blue-50 text-blue-800",
    pin: "bg-blue-600 text-white",
    fill: "#2563eb",
  },
  none: {
    icon: CircleHelp,
    badge: "border-slate-200 bg-slate-50 text-slate-600",
    pin: "bg-white text-slate-500",
    fill: "#64748b",
  },
};

export const STATUSES: WaterStatus[] = [
  "no_water",
  "low_pressure",
  "water_back",
];
