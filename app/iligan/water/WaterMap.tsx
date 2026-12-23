"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Polygon,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslation } from "react-i18next";
import boundaries from "@/data/iligan/barangay-boundaries.json";
import { cn } from "@/lib/utils";
import type { BarangayWater } from "@/lib/water/summary";
import { STATUS_META } from "./statusMeta";

type LatLng = [number, number];

// GeoJSON is lon/lat, Leaflet wants lat/lon.
const SHAPES = boundaries.features.map((f) => ({
  code: f.properties.code,
  rings: f.geometry.coordinates.map((ring) =>
    ring.map(([lon, lat]): LatLng => [lat, lon]),
  ),
}));

// Most people live along the coast. The upland barangays are far larger, and
// showing the whole city first would shrink the rest to dots.
const CENTRE_BOUNDS = L.latLngBounds([8.183, 124.212], [8.27, 124.278]);
const CITY_BOUNDS = L.latLngBounds(SHAPES.flatMap((s) => s.rings.flat()));

function View({ whole }: { whole: boolean }) {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(whole ? CITY_BOUNDS : CENTRE_BOUNDS, { animate: false });
    };
    fit();
    const timer = setTimeout(fit, 150);
    return () => clearTimeout(timer);
  }, [map, whole]);
  return null;
}

export default function WaterMap({
  barangays,
  selected,
  onSelect,
}: {
  barangays: BarangayWater[];
  selected: string | null;
  onSelect: (code: string) => void;
}) {
  const { t } = useTranslation("water");
  const [whole, setWhole] = useState(false);
  const byCode = useMemo(
    () => new Map(barangays.map((b) => [b.code, b])),
    [barangays],
  );
  // Draw the selected outline last so its border sits on top.
  const shapes = useMemo(
    () =>
      [...SHAPES].sort(
        (a, b) => Number(a.code === selected) - Number(b.code === selected),
      ),
    [selected],
  );

  return (
    <div className="relative h-full w-full">
      <MapContainer
        bounds={CENTRE_BOUNDS}
        className="z-0 h-full w-full"
        scrollWheelZoom={false}
        zoomSnap={0.25}
      >
        <View whole={whole} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_2cjc_1_7bf841ba32475572565a719f"
        />
        {shapes.map(({ code, rings }) => {
          const b = byCode.get(code);
          if (!b) return null;
          const status = b.status ?? "none";
          const { icon: Icon, pin, fill } = STATUS_META[status];
          const active = code === selected;
          return (
            <Polygon
              // Leaflet only reads some options once, so remount on change.
              key={`${code}-${status}-${b.confirmed}-${active}`}
              positions={rings}
              pathOptions={{
                color: active ? "#0f172a" : b.status ? fill : "#94a3b8",
                weight: active ? 3 : b.status ? 2 : 1,
                dashArray: b.status && !b.confirmed ? "5 5" : undefined,
                fillColor: fill,
                fillOpacity: b.status ? (b.confirmed ? 0.45 : 0.18) : 0.04,
              }}
              eventHandlers={{ click: () => onSelect(code) }}
            >
              {b.status && (
                <Tooltip
                  permanent
                  direction="center"
                  className="border-0! bg-transparent! p-0! shadow-none! before:hidden!"
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow",
                      pin,
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                </Tooltip>
              )}
            </Polygon>
          );
        })}
      </MapContainer>
      <button
        type="button"
        onClick={() => setWhole((v) => !v)}
        className="absolute top-3 right-3 z-10 min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
      >
        {whole ? t("map.city") : t("map.all")}
      </button>
    </div>
  );
}
