// src/components/MapView.tsx
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

// -- import your JSON data --
import rawLocations from "@/data/gyms-with-coords.json";

const ChangeMapView = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 12);
  }, [center, map]);
  return null;
};

interface ClimbingLocation {
  id: number;
  name: string;
  lat: number;
  lng: number;
  type: string;
  difficulty: string;
  description: string;
  imageUrl: string;
  category: "outdoor" | "gym";
}

interface MapViewProps {
  userCity?: string;
  userCoordinates?: [number, number];
  difficultyFilter?: string | null;
  routeTypeFilter?: string | null;
}

// Leaflet icons
const customIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const climbingIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const gymIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const getLocationIcon = (loc: ClimbingLocation) =>
  loc.category === "gym" ? gymIcon : climbingIcon;

const MapView = ({
  userCity,
  userCoordinates,
  difficultyFilter,
  routeTypeFilter,
}: MapViewProps) => {
  const [locations, setLocations] = useState<ClimbingLocation[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    userCoordinates || [43.1325184, -88.080384] // fallback to Wisconsin center
  );
  const [, setLocation] = useLocation();

  useEffect(() => {
    // 1) Load the JSON (already geocoded)  
    let data = rawLocations as ClimbingLocation[];

    // 2) Apply your filters
    data = data.filter((loc) => {
      if (difficultyFilter) {
        const d = loc.difficulty;
        if (
          difficultyFilter === "beginner" &&
          !["V0", "V1", "V2", "5.1", "5.2", "5.3", "5.4", "5.5"].some((g) =>
            d.includes(g)
          )
        )
          return false;
        if (
          difficultyFilter === "intermediate" &&
          !["V3", "V4", "V5", "5.6", "5.7", "5.8", "5.9"].some((g) =>
            d.includes(g)
          )
        )
          return false;
        if (
          difficultyFilter === "advanced" &&
          !["V6", "V7", "V8", "5.10", "5.11"].some((g) => d.includes(g))
        )
          return false;
        if (
          difficultyFilter === "expert" &&
          !["V9", "V10", "5.12", "5.13", "5.14"].some((g) =>
            d.includes(g)
          )
        )
          return false;
      }
      if (routeTypeFilter) {
        if (routeTypeFilter === "gym") return loc.category === "gym";
        return loc.type.toLowerCase().includes(routeTypeFilter.toLowerCase());
      }
      return true;
    });

    setLocations(data);
  }, [difficultyFilter, routeTypeFilter]);

  // recenter map if userCoordinates changes
  useEffect(() => {
    if (userCoordinates) setMapCenter(userCoordinates);
  }, [userCoordinates]);

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border">
      <MapContainer
        center={userCoordinates || mapCenter}
        zoom={userCoordinates ? 12 : 8}
        className="w-full h-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
        />
        <ChangeMapView center={userCoordinates || mapCenter} />

        {userCoordinates && (
          <Marker position={userCoordinates} icon={customIcon}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold">Your Location</h3>
                <p className="text-sm">You are here!</p>
              </div>
            </Popup>
          </Marker>
        )}

        {locations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.lat, loc.lng]}
            icon={getLocationIcon(loc)}
          >
            <Popup>
              <div className="p-1 max-w-60">
                <h3 className="font-bold text-base">{loc.name}</h3>
                <div className="flex items-center text-xs text-gray-600 mb-1">
                  <span>{loc.type}</span>
                  <span className="mx-1">•</span>
                  <span>{loc.difficulty}</span>
                </div>
                <img
                  src={loc.imageUrl}
                  alt={loc.name}
                  className="w-full h-24 object-cover mb-2 rounded"
                />
                <p className="text-xs mb-2">{loc.description}</p>
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    className="text-xs py-1 px-2 h-auto"
                    onClick={() => setLocation(`/route-detail?id=${loc.id}`)}
                  >
                    View Routes
                  </Button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
