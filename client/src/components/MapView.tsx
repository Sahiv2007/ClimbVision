import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";
// Import error handling for JSON data
const rawLocations = [
  {
    "id": 1,
    "name": "Devil's Lake State Park",
    "lat": 43.4221,
    "lng": -89.7304,
    "type": "Trad Climbing & Bouldering",
    "difficulty": "5.3-5.12d",
    "description": "Wisconsin's premier climbing destination with 500-foot quartzite bluffs and over 1,600 established routes. Features everything from beginner climbs to challenging multi-pitch routes.",
    "imageUrl": "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    "category": "outdoor"
  },
  {
    "id": 2,
    "name": "Interstate State Park (Wisconsin)",
    "lat": 45.3956,
    "lng": -92.6469,
    "type": "Trad & Sport Climbing",
    "difficulty": "5.5-5.11",
    "description": "Stunning basalt columns and potholes carved by glacial meltwater. Multi-pitch climbing with scenic St. Croix River views.",
    "imageUrl": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    "category": "outdoor"
  },
  {
    "id": 3,
    "name": "Blue Mounds State Park",
    "lat": 43.0331,
    "lng": -89.8456,
    "type": "Bouldering & Short Routes",
    "difficulty": "V0-V8, 5.4-5.10",
    "description": "Sandstone outcroppings with excellent bouldering and short traditional routes. Great for beginners and families.",
    "imageUrl": "https://images.unsplash.com/photo-1551524164-6cf2ac607ee4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    "category": "outdoor"
  },
  {
    "id": 51,
    "name": "Vertical Endeavors - Madison",
    "lat": 43.0127,
    "lng": -89.4443,
    "type": "Gym",
    "difficulty": "All levels",
    "description": "Premier indoor climbing facility with top-rope, lead, and bouldering areas. Features auto-belays and extensive training equipment.",
    "imageUrl": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    "category": "gym"
  },
  {
    "id": 52,
    "name": "Adventure Rock - Milwaukee",
    "lat": 43.0642,
    "lng": -87.9073,
    "type": "Gym",
    "difficulty": "All levels",
    "description": "Large climbing gym with varied terrain, youth programs, and fitness training areas.",
    "imageUrl": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    "category": "gym"
  },
  {
    "id": 53,
    "name": "Boulder & Brews - Green Bay",
    "lat": 44.5133,
    "lng": -88.0198,
    "type": "Gym",
    "difficulty": "All levels",
    "description": "Unique climbing gym with craft beer selection and social climbing atmosphere.",
    "imageUrl": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    "category": "gym"
  }
];
import "leaflet/dist/leaflet.css";

const ChangeMapView = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  map.setView(center);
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
  category: 'outdoor' | 'gym';
}

interface MapViewProps {
  userCity?: string;
  userCoordinates?: [number, number];
  difficultyFilter?: string | null;
  routeTypeFilter?: string | null;
}

const customIcon = new Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#EF4444" width="24" height="24">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.5" fill="white"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24]
});

const climbingIcon = new Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#10B981" width="24" height="24">
      <path d="M6 19h12v2H6v-2zm6-15.5L8.5 7h7L12 3.5zm0 0L15.5 7h3L12 3.5zm0 0L8.5 7H5l7-3.5z"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24]
});

const gymIcon = new Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#8B5CF6" width="24" height="24">
      <path d="M19 21V9l-6-4.5L7 9v12h4v-7h2v7h6z"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24]
});

const getLocationIcon = (location: ClimbingLocation) => {
  if (location.category === 'gym') {
    return gymIcon;
  } else {
    return climbingIcon;
  }
};

const MapView = ({ userCoordinates, difficultyFilter, routeTypeFilter }: MapViewProps) => {
  const [locations, setLocations] = useState<ClimbingLocation[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    userCoordinates || [43.1325184, -88.080384]
  );

  useEffect(() => {
    // Load the pre-geocoded list only once
    setLocations([...rawLocations]);
  }, []);

  useEffect(() => {
    if (userCoordinates) {
      setMapCenter(userCoordinates);
    }
  }, [userCoordinates]);

  // Apply filters to locations
  const filteredLocations = locations.filter(location => {
    if (difficultyFilter && difficultyFilter !== 'all') {
      if (difficultyFilter === 'beginner' && !location.difficulty.includes('5.3') && !location.difficulty.includes('5.4') && !location.difficulty.includes('5.5') && !location.difficulty.includes('V0') && !location.difficulty.includes('V1')) {
        return false;
      }
      if (difficultyFilter === 'intermediate' && !location.difficulty.includes('5.6') && !location.difficulty.includes('5.7') && !location.difficulty.includes('5.8') && !location.difficulty.includes('5.9') && !location.difficulty.includes('V2') && !location.difficulty.includes('V3')) {
        return false;
      }
      if (difficultyFilter === 'advanced' && !location.difficulty.includes('5.10') && !location.difficulty.includes('5.11') && !location.difficulty.includes('5.12') && !location.difficulty.includes('V4') && !location.difficulty.includes('V5') && !location.difficulty.includes('V6')) {
        return false;
      }
    }

    if (routeTypeFilter && routeTypeFilter !== 'all') {
      if (routeTypeFilter === 'bouldering' && !location.type.toLowerCase().includes('boulder')) {
        return false;
      }
      if (routeTypeFilter === 'sport' && !location.type.toLowerCase().includes('sport')) {
        return false;
      }
      if (routeTypeFilter === 'trad' && !location.type.toLowerCase().includes('trad')) {
        return false;
      }
      if (routeTypeFilter === 'gym' && location.category !== 'gym') {
        return false;
      }
    }

    return true;
  });

  return (
    <div style={{ height: "100%", width: "100%" }}>
      <MapContainer center={mapCenter} zoom={10} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ChangeMapView center={mapCenter} />
        {filteredLocations.map(loc => (
          <Marker
            key={loc.id}
            position={[loc.lat, loc.lng]}
            icon={getLocationIcon(loc)}
          >
            <Popup>
              <div className="p-2">
                <strong className="text-lg">{loc.name}</strong><br />
                <span className="text-sm text-gray-600">{loc.type} • {loc.difficulty}</span><br />
                <p className="text-sm mt-1">{loc.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;