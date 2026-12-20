import { useEffect, useMemo, useState, type ReactNode } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import "@/assets/styles/leaflet.css";
import { ArrowRight, Maximize2, MapPin } from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Complaint, ComplaintPriority, ComplaintStatus } from "@/types/complaint.types";
import { COMPLAINT_PRIORITIES, COMPLAINT_STATUSES, DEFAULT_MAP_ZOOM } from "@/utils/constants";
import { formatShortDate } from "@/utils/formatDate";
import { assetUrl } from "@/utils/helpers";
import {
  PRIORITY_PIN_COLORS,
  STATUS_PIN_COLORS,
  computeMapCenter,
  filterGeotaggedComplaints,
  getPriorityPinColor,
  getStatusPinColor,
} from "@/utils/mapHelpers";

function createColoredPinIcon(color: string, isCritical: boolean) {
  const ring = isCritical ? `<circle cx="15" cy="14" r="13" stroke="${color}" stroke-width="2" stroke-opacity="0.35" fill="none"/>` : "";
  return L.divIcon({
    className: "citycare-colored-pin",
    html: `<svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${ring}
      <path d="M15 2C8.373 2 3 7.373 3 14c0 9.5 12 21 12 21s12-11.5 12-21c0-6.627-5.373-12-12-12z" fill="${color}" stroke="#ffffff" stroke-width="2"/>
      <circle cx="15" cy="13.5" r="4.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [30, 38],
    iconAnchor: [15, 36],
    popupAnchor: [0, -32],
  });
}

function AutoFitBounds({ complaints, fitTick }: { complaints: Complaint[]; fitTick: number }) {
  const map = useMap();
  useEffect(() => {
    if (complaints.length === 0) return;
    if (complaints.length === 1) {
      map.setView([complaints[0].latitude, complaints[0].longitude], DEFAULT_MAP_ZOOM);
      return;
    }
    const bounds = L.latLngBounds(complaints.map((c) => [c.latitude, c.longitude] as [number, number]));
    map.fitBounds(bounds, { padding: [42, 42], maxZoom: 15 });
  }, [complaints, fitTick, map]);
  return null;
}

export function CityIssueMap({
  complaints,
  baseDetailPath,
  heightClass = "h-[480px]",
  title = "Citywide Interactive Issue Map",
  defaultColorBy = "priority",
  headerAction,
}: {
  complaints: Complaint[];
  baseDetailPath: string;
  heightClass?: string;
  title?: string;
  defaultColorBy?: "priority" | "status";
  headerAction?: ReactNode;
}) {
  const [colorBy, setColorBy] = useState<"priority" | "status">(defaultColorBy);
  const [fitTick, setFitTick] = useState(0);

  const geotagged = useMemo(() => filterGeotaggedComplaints(complaints), [complaints]);
  const center = useMemo(() => computeMapCenter(geotagged), [geotagged]);

  const iconCache = useMemo(() => {
    const map = new Map<string, L.DivIcon>();
    for (const p of COMPLAINT_PRIORITIES) {
      map.set(`priority-${p}`, createColoredPinIcon(PRIORITY_PIN_COLORS[p], p === "Critical"));
    }
    for (const s of COMPLAINT_STATUSES) {
      map.set(`status-${s}`, createColoredPinIcon(STATUS_PIN_COLORS[s], false));
    }
    return map;
  }, []);

  const legendItems = useMemo(() => {
    if (colorBy === "priority") {
      return COMPLAINT_PRIORITIES.map((p: ComplaintPriority) => ({
        label: p,
        color: getPriorityPinColor(p),
        count: geotagged.filter((c) => c.priority === p).length,
      }));
    }
    return COMPLAINT_STATUSES.map((s: ComplaintStatus) => ({
      label: s,
      color: getStatusPinColor(s),
      count: geotagged.filter((c) => c.status === s).length,
    }));
  }, [colorBy, geotagged]);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><span>{title}</span></CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Plotting {geotagged.length} geotagged issue{geotagged.length === 1 ? "" : "s"} — click any pin to inspect details
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border bg-muted p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setColorBy("priority")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${colorBy === "priority" ? "bg-white text-slate-900 shadow-sm" : "text-muted-foreground hover:text-slate-900"}`}
            >
              Color by Priority
            </button>
            <button
              type="button"
              onClick={() => setColorBy("status")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${colorBy === "status" ? "bg-white text-slate-900 shadow-sm" : "text-muted-foreground hover:text-slate-900"}`}
            >
              Color by Status
            </button>
          </div>
          {geotagged.length > 0 && (
            <Button type="button" variant="outline" size="sm" onClick={() => setFitTick((v) => v + 1)}>
              <Maximize2 className="h-3.5 w-3.5" />Fit Pins
            </Button>
          )}
          {headerAction}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {geotagged.length === 0 ? (
          <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed bg-slate-50 text-center ${heightClass}`}>
            <MapPin className="mb-2 h-7 w-7 text-slate-400" />
            <p className="text-sm font-medium text-slate-700">No geotagged complaints match the current selection</p>
            <p className="mt-1 text-xs text-muted-foreground">Issues with pinned coordinates will automatically appear on this map.</p>
          </div>
        ) : (
          <div className={`overflow-hidden rounded-xl border ${heightClass}`}>
            <MapContainer center={center} zoom={DEFAULT_MAP_ZOOM} scrollWheelZoom className="h-full w-full">
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <AutoFitBounds complaints={geotagged} fitTick={fitTick} />
              {geotagged.map((item) => {
                const key = colorBy === "priority" ? `priority-${item.priority}` : `status-${item.status}`;
                const icon = iconCache.get(key) ?? createColoredPinIcon("#0284c7", false);
                return (
                  <Marker key={item.complaintId} position={[item.latitude, item.longitude]} icon={icon}>
                    <Popup minWidth={240} maxWidth={290}>
                      <div className="space-y-2 py-0.5 text-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-mono text-xs font-bold text-sky-700">{item.complaintId}</span>
                          <div className="flex items-center gap-1"><PriorityBadge priority={item.priority} /><StatusBadge status={item.status} /></div>
                        </div>
                        <p className="text-sm font-semibold leading-snug text-slate-900">{item.title}</p>
                        <div className="space-y-0.5 text-xs text-slate-600">
                          <p>{item.category}</p><p className="truncate">{item.location}</p>
                          <p className="text-[11px] text-slate-500">Reported {formatShortDate(item.createdAt)}</p>
                        </div>
                        {item.imageUrls[0] && <img src={assetUrl(item.imageUrls[0])} alt={item.title} className="h-24 w-full rounded-md border object-cover" />}
                        <Link to={`${baseDetailPath}/${item.complaintId}`} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700">
                          Inspect Issue <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          <span className="text-xs font-medium text-muted-foreground">Legend:</span>
          {legendItems.map((entry) => (
            <span key={entry.label} className="inline-flex items-center gap-1.5 rounded-full border bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>{entry.label}</span>
              <span className="font-semibold text-slate-900">({entry.count})</span>
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
