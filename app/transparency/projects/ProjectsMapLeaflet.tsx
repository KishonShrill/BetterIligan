"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { Minus, Plus } from "lucide-react";
import "leaflet/dist/leaflet.css";
import {
  PROJECT_TYPE_COLORS,
  clusterPoints,
  type Project,
} from "@/lib/projects";

export interface MapProject {
  project: Project;
  lat: number;
  lon: number;
  approximate: boolean;
}

interface MapLabels {
  map: string;
  zoomIn: string;
  zoomOut: string;
  cluster: (count: number) => string;
  dot: (project: Project) => string;
}

const ILIGAN_CENTER: [number, number] = [8.228, 124.2452];
const CLUSTER_RADIUS_PX = 28;

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

// An 18 px dot in its type colour with a 2 px white ring, inside a 28 px hit
// area (WCAG target size). Selected adds a dark outer ring; approximate is a
// hollow dot. Colour means type only.
function dotIcon(
  id: string,
  color: string,
  selected: boolean,
  approximate: boolean,
  label: string,
): L.DivIcon {
  const fill = approximate ? "#ffffff" : color;
  const border = approximate ? `3px solid ${color}` : "2px solid #ffffff";
  const ring = selected
    ? "0 0 0 3px #0f172a, 0 1px 3px rgba(0,0,0,.35)"
    : "0 1px 3px rgba(0,0,0,.35)";
  return L.divIcon({
    className: "",
    html: `<span data-project-id="${escapeHtml(id)}" style="display:flex;width:28px;height:28px;align-items:center;justify-content:center">
      <span style="display:block;box-sizing:border-box;width:${selected ? 22 : 18}px;height:${selected ? 22 : 18}px;border-radius:9999px;background:${fill};border:${border};box-shadow:${ring}"></span>
      <span class="sr-only">${escapeHtml(label)}</span>
    </span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

// Several projects in one spot: their shared type colour, or white with dark
// text when the types differ (no colour stands for "mixed").
function clusterIcon(color: string | null, count: number, label: string) {
  const bg = color ?? "#ffffff";
  const fg = color ? "#ffffff" : "#0f172a";
  const border = color ? "2px solid #ffffff" : "2px solid #0f172a";
  return L.divIcon({
    className: "",
    html: `<span style="display:flex;width:36px;height:36px;align-items:center;justify-content:center;border-radius:9999px;background:${bg};color:${fg};border:${border};box-shadow:0 1px 3px rgba(0,0,0,.35);font:700 14px/1 var(--font-kapwa-sans, Inter, sans-serif)"><span aria-hidden="true">${count}</span><span class="sr-only">${escapeHtml(label)}</span></span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

// Leaflet markers are focusable (tabindex 0, role button) but only act on
// Enter when a popup is bound, so Enter and Space are handled here.
function isActivationKey(e: L.LeafletEvent): boolean {
  const original = (e as L.LeafletKeyboardEvent).originalEvent;
  if (original?.key === " ") {
    // Space would also scroll the page.
    original.preventDefault();
    return true;
  }
  return original?.key === "Enter";
}

function useZoom() {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useEffect(() => {
    const onZoom = () => setZoom(map.getZoom());
    map.on("zoomend", onZoom);
    return () => {
      map.off("zoomend", onZoom);
    };
  }, [map]);
  return zoom;
}

function ProjectMarkers({
  items,
  selectedId,
  onSelect,
  labels,
}: {
  items: MapProject[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  labels: MapLabels;
}) {
  const map = useMap();
  const zoom = useZoom();
  const zoomToMembers = (members: MapProject[]) =>
    map.fitBounds(L.latLngBounds(members.map((m) => [m.lat, m.lon])), {
      padding: [60, 60],
      maxZoom: 18,
    });

  // Clusters depend only on zoom (pixel distance at that zoom), not on pan.
  const clusters = useMemo(() => {
    const byId = new Map(items.map((i) => [i.project.contractId, i]));
    return clusterPoints(
      items.map((i) => {
        const p = map.project([i.lat, i.lon], zoom);
        return { id: i.project.contractId, x: p.x, y: p.y };
      }),
      CLUSTER_RADIUS_PX,
    ).map((c) => ({
      members: c.ids.map((id) => byId.get(id)!),
      center: map.unproject([c.center.x, c.center.y], zoom),
    }));
  }, [items, zoom, map]);

  return (
    <>
      {clusters.map(({ members, center }) => {
        const selectedMember = members.find(
          (m) => m.project.contractId === selectedId,
        );
        if (members.length === 1 || selectedMember) {
          // The selected project always shows as its own dot.
          return members.map((m) => (
            <Marker
              key={m.project.contractId}
              position={[m.lat, m.lon]}
              icon={dotIcon(
                m.project.contractId,
                PROJECT_TYPE_COLORS[m.project.type],
                m.project.contractId === selectedId,
                m.approximate,
                labels.dot(m.project),
              )}
              title={labels.dot(m.project)}
              zIndexOffset={m.project.contractId === selectedId ? 1000 : 0}
              eventHandlers={{
                click: () => onSelect(m.project.contractId),
                keypress: (e) => {
                  if (isActivationKey(e)) onSelect(m.project.contractId);
                },
              }}
            />
          ));
        }
        const types = new Set(members.map((m) => m.project.type));
        const color =
          types.size === 1 ? PROJECT_TYPE_COLORS[[...types][0]] : null;
        return (
          <Marker
            key={members.map((m) => m.project.contractId).join("|")}
            position={center}
            icon={clusterIcon(
              color,
              members.length,
              labels.cluster(members.length),
            )}
            title={labels.cluster(members.length)}
            eventHandlers={{
              click: () => zoomToMembers(members),
              keypress: (e) => {
                if (isActivationKey(e)) zoomToMembers(members);
              },
            }}
          />
        );
      })}
    </>
  );
}

function FitToItems({ items }: { items: MapProject[] }) {
  const map = useMap();
  const key = items.map((i) => i.project.contractId).join(",");
  useEffect(() => {
    if (items.length === 0) return;
    const fit = () =>
      map.fitBounds(L.latLngBounds(items.map((i) => [i.lat, i.lon])), {
        padding: [40, 40],
        maxZoom: 15,
      });
    map.invalidateSize();
    // While the map is hidden (phone list view) it has no size, and fitting
    // then yields an invalid zoom: wait until it is shown again.
    if (map.getSize().x > 0) {
      fit();
      return;
    }
    const onResize = () => {
      if (map.getSize().x === 0) return;
      map.off("resize", onResize);
      fit();
    };
    map.on("resize", onResize);
    return () => {
      map.off("resize", onResize);
    };
    // Refit only when the set of projects changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function FlyToSelected({ item }: { item: MapProject | null }) {
  const map = useMap();
  useEffect(() => {
    if (!item) return;
    // The map may have just been shown again (phone list view → map).
    map.invalidateSize();
    if (map.getSize().x === 0) return;
    const zoom = Math.max(map.getZoom() || 0, 15);
    // On phone the card covers the lower part of the map: aim the dot at the
    // upper quarter instead of the centre.
    const phone = window.matchMedia("(max-width: 1023px)").matches;
    const target = map.project([item.lat, item.lon], zoom);
    if (phone) target.y += map.getSize().y * 0.3;
    map.flyTo(map.unproject(target, zoom), zoom, { duration: 0.6 });
  }, [item, map]);
  return null;
}

function FixResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

// Zoom buttons in the site's map-control style (components/ui/MapLibreControls
// is tied to MapLibre's MapRef, so the look is reused, not the component).
function ZoomControls({ labels }: { labels: MapLabels }) {
  const map = useMap();
  const button =
    "flex h-11 w-11 items-center justify-center text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 focus-visible:outline-none";
  return (
    <div className="pointer-events-auto absolute top-3 right-3 z-[1000] flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label={labels.zoomIn}
        className={button}
      >
        <Plus className="h-5 w-5" aria-hidden />
      </button>
      <div className="h-px bg-slate-200" />
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label={labels.zoomOut}
        className={button}
      >
        <Minus className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}

export default function ProjectsMapLeaflet({
  items,
  selectedId,
  onSelect,
  labels,
}: {
  items: MapProject[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  labels: MapLabels;
}) {
  const selected =
    items.find((i) => i.project.contractId === selectedId) ?? null;
  return (
    <MapContainer
      center={ILIGAN_CENTER}
      zoom={12}
      className="h-full w-full"
      zoomControl={false}
      aria-label={labels.map}
    >
      <FixResize />
      <FitToItems items={items} />
      <FlyToSelected item={selected} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_2cjc_1_7bf841ba32475572565a719f"
      />
      {selected?.approximate && (
        <Circle
          center={[selected.lat, selected.lon]}
          radius={600}
          interactive={false}
          pathOptions={{
            color: PROJECT_TYPE_COLORS[selected.project.type],
            weight: 2,
            dashArray: "6 6",
            fillOpacity: 0.08,
          }}
        />
      )}
      <ProjectMarkers
        items={items}
        selectedId={selectedId}
        onSelect={onSelect}
        labels={labels}
      />
      <ZoomControls labels={labels} />
    </MapContainer>
  );
}
