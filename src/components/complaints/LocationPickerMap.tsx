import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "@/assets/styles/leaflet.css";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_MAP_ZOOM } from "@/utils/constants";

const pinIcon = L.divIcon({
  className: "citycare-map-pin",
  html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 24 16 24s16-12 16-24C32 7.163 24.837 0 16 0z" fill="#0284c7"/>
    <circle cx="16" cy="15" r="6" fill="#ffffff"/>
  </svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
});

function MapCenterUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
}

function ClickHandler({ interactive, onSelect }: { interactive: boolean; onSelect?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (interactive && onSelect) onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

const WARD_PRESETS: Array<{ label: string; lat: number; lng: number }> = [
  { label: "Connaught Place", lat: 28.6315, lng: 77.2167 },
  { label: "Civil Lines", lat: 28.6762, lng: 77.2248 },
  { label: "Karol Bagh", lat: 28.6442, lng: 77.1888 },
  { label: "Lajpat Nagar", lat: 28.5677, lng: 77.2433 },
  { label: "Rajouri Garden", lat: 28.6421, lng: 77.1189 },
];

export function LocationPickerMap({
  latitude,
  longitude,
  interactive = false,
  heightClass = "h-72",
  onChange,
}: {
  latitude: number;
  longitude: number;
  interactive?: boolean;
  heightClass?: string;
  onChange?: (lat: number, lng: number) => void;
}) {
  const handleDetectCurrentLocation = () => {
    if (!navigator.geolocation || !onChange) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => onChange(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6))),
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      {interactive && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              Click anywhere on the map to pin exact issue coordinates ({latitude.toFixed(4)}, {longitude.toFixed(4)})
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleDetectCurrentLocation}>
              <LocateFixed className="h-3.5 w-3.5 text-primary" />Use My GPS
            </Button>
          </div>
          {onChange && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
              <span>Quick ward jump:</span>
              {WARD_PRESETS.map((ward) => (
                <button
                  key={ward.label}
                  type="button"
                  onClick={() => onChange(ward.lat, ward.lng)}
                  className="rounded-full border bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700 transition-colors hover:border-primary hover:bg-sky-50 hover:text-primary"
                >
                  {ward.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className={`overflow-hidden rounded-xl border ${heightClass}`}>
        <MapContainer center={[latitude, longitude]} zoom={DEFAULT_MAP_ZOOM} scrollWheelZoom={interactive} className="h-full w-full">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapCenterUpdater lat={latitude} lng={longitude} />
          <ClickHandler interactive={interactive} onSelect={onChange} />
          <Marker position={[latitude, longitude]} icon={pinIcon} />
        </MapContainer>
      </div>
    </div>
  );
}
