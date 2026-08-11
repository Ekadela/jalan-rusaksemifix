import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface MapPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
  initialLocation?: { lat: number; lng: number };
}

// Koordinat tengah Surabaya
const SURABAYA_CENTER = { lat: -7.2575, lng: 112.7521 };

export function MapPicker({ onLocationSelect, initialLocation }: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [selectedLocation, setSelectedLocation] = useState(
    initialLocation || SURABAYA_CENTER
  );
  const [address, setAddress] = useState<string>("");

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Import Leaflet secara dynamic
    import("leaflet").then((L) => {
      // Fix icon default Leaflet
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, {
        center: [SURABAYA_CENTER.lat, SURABAYA_CENTER.lng],
        zoom: 13,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const initialPos = initialLocation || SURABAYA_CENTER;
      const marker = L.marker([initialPos.lat, initialPos.lng], {
        draggable: true,
      }).addTo(map);

      markerRef.current = marker;
      mapInstanceRef.current = map;

      const handleLocationChange = async (lat: number, lng: number) => {
        // Reverse geocoding pakai Nominatim (gratis, OpenStreetMap)
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { "Accept-Language": "id" } }
          );
          const data = await res.json();
          const addr = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          setAddress(addr);
          setSelectedLocation({ lat, lng });
          onLocationSelect({ lat, lng, address: addr });
        } catch {
          const addr = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          setAddress(addr);
          setSelectedLocation({ lat, lng });
          onLocationSelect({ lat, lng, address: addr });
        }
      };

      // Klik di peta → pindahkan marker
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        handleLocationChange(lat, lng);
      });

      // Drag marker
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        handleLocationChange(pos.lat, pos.lng);
      });
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground flex items-center gap-2">
        <MapPin className="w-4 h-4 text-primary" />
        Lokasi Jalan Rusak
      </label>

      <div
        ref={mapRef}
        className="w-full h-72 rounded-lg border-2 border-border overflow-hidden"
        style={{ zIndex: 0 }}
      />

      {address && (
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="text-primary font-medium">Lokasi dipilih:</span> {address}
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        Koordinat: {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
      </p>

      <p className="text-xs text-muted-foreground/60">
        Klik pada peta atau geser pin untuk memilih lokasi
      </p>
    </div>
  );
}
