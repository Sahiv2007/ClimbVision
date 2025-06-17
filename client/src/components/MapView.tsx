import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

// Component to handle map center changes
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
  category: 'outdoor' | 'gym';
}

interface MapViewProps {
  userCity?: string;
  userCoordinates?: [number, number];
  difficultyFilter?: string | null;
  routeTypeFilter?: string | null;
}

// Fix for Leaflet's default icon paths
const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Primary marker icon for outdoor climbing locations
const climbingIcon = new Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/9485/9485378.png", 
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

// Gym marker icon for indoor climbing facilities
const gymIcon = new Icon({
  iconUrl: "https://i.imgur.com/xwHDOtP.png", 
  iconSize: [30, 30],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

// Function to get the appropriate icon based on location category
const getLocationIcon = (location: ClimbingLocation) => {
  return location.category === 'gym' ? gymIcon : climbingIcon;
};

const MapView = ({ 
  userCity, 
  userCoordinates,
  difficultyFilter,
  routeTypeFilter
}: MapViewProps) => {
  const [locations, setLocations] = useState<ClimbingLocation[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    userCoordinates || [40.7128, -74.0060] // Default to NYC
  );
  const [, setLocation] = useLocation();

  // Generate climbing locations based on user location
  useEffect(() => {
    // Use the user's coordinates if available, or default ones
    const center = userCoordinates || mapCenter;

    // Real Wisconsin climbing locations based on your coordinates (43.1325184, -88.080384)
    const wisconsinLocations: ClimbingLocation[] = [
      {
        id: 1,
        name: "Devil's Lake State Park",
        lat: 43.4221,
        lng: -89.7304,
        type: "Trad Climbing & Bouldering",
        difficulty: "5.3-5.12d",
        description: "Wisconsin's premier climbing destination with 500-foot quartzite bluffs and over 1,600 established routes. Features everything from beginner climbs to challenging multi-pitch routes.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 2,
        name: "Rib Mountain State Park",
        lat: 44.9289,
        lng: -89.6940,
        type: "Sport Climbing",
        difficulty: "5.6-5.11a",
        description: "Quartzite climbing on Wisconsin's highest peak. Features both traditional and sport routes with beautiful views of central Wisconsin.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 3,
        name: "Blue Mounds State Park",
        lat: 43.0234,
        lng: -89.8487,
        type: "Bouldering",
        difficulty: "V0-V8",
        description: "Excellent bouldering on quartzite formations. Popular day trip destination with varied problems for all skill levels.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 4,
        name: "Pewit's Nest",
        lat: 43.4890,
        lng: -89.8624,
        type: "Ice Climbing",
        difficulty: "WI2-WI4",
        description: "Wisconsin's premier ice climbing destination in winter. Stunning gorge with reliable ice formation and multiple routes.",
        imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 5,
        name: "Interstate State Park",
        lat: 45.3943,
        lng: -92.6468,
        type: "Traditional Climbing",
        difficulty: "5.4-5.10c",
        description: "Historic climbing area on the St. Croix River with basalt formations. Known for classic traditional routes and beautiful river views.",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 6,
        name: "Balanced Rock (Holy Hill)",
        lat: 43.3297,
        lng: -88.3431,
        type: "Bouldering",
        difficulty: "V1-V6",
        description: "Local bouldering spot near your location with interesting granite problems. Great for quick sessions and training.",
        imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      // Wisconsin Climbing Gyms
      {
        id: 51,
        name: "Vertical Endeavors Milwaukee",
        lat: 43.0389,
        lng: -87.9065,
        type: "Climbing Gym",
        difficulty: "5.5-5.13",
        description: "Premier climbing gym with 14,000 sq ft of climbing terrain. Features lead climbing, top-rope, bouldering, and youth programs. Open 7 days a week with gear rental available.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'gym'
      },
      {
        id: 52,
        name: "Adventure Rock Madison",
        lat: 43.0731,
        lng: -89.4012,
        type: "Climbing Gym",
        difficulty: "5.4-5.12",
        description: "Family-friendly climbing facility with extensive bouldering area and top-rope walls. Offers classes for all ages and skill levels, birthday parties, and corporate events.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'gym'
      },
      {
        id: 53,
        name: "Momentum Indoor Climbing",
        lat: 43.0642,
        lng: -87.9073,
        type: "Climbing Gym",
        difficulty: "5.3-5.13+",
        description: "Modern climbing facility featuring 40-foot walls, extensive bouldering cave, and training area. Professional route setting with monthly resets and competitions.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'gym'
      }
    ];

    // Filter locations based on user preferences
    let filteredLocations = wisconsinLocations;

    if (difficultyFilter && difficultyFilter !== 'all') {
      filteredLocations = filteredLocations.filter(location => 
        location.difficulty.toLowerCase().includes(difficultyFilter.toLowerCase())
      );
    }

    if (routeTypeFilter && routeTypeFilter !== 'all') {
      if (routeTypeFilter === 'gym') {
        filteredLocations = filteredLocations.filter(location => location.category === 'gym');
      } else {
        filteredLocations = filteredLocations.filter(location => 
          location.type.toLowerCase().includes(routeTypeFilter.toLowerCase()) && 
          location.category === 'outdoor'
        );
      }
    }

    setLocations(filteredLocations);

    // Update map center if user coordinates are provided
    if (userCoordinates) {
      setMapCenter(userCoordinates);
      console.log('Setting user coordinates:', userCoordinates);
    }
  }, [userCoordinates, difficultyFilter, routeTypeFilter, userCity]);

  const handleLocationClick = (location: ClimbingLocation) => {
    setLocation(`/route-detail?id=${location.id}&name=${encodeURIComponent(location.name)}&type=${encodeURIComponent(location.type)}&difficulty=${encodeURIComponent(location.difficulty)}&description=${encodeURIComponent(location.description)}&imageUrl=${encodeURIComponent(location.imageUrl)}`);
  };

  return (
    <div className="w-full h-full">
      <MapContainer 
        center={mapCenter} 
        zoom={10} 
        className="w-full h-full rounded-lg"
        style={{ height: '100%', width: '100%' }}
      >
        <ChangeMapView center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {locations.map((location) => (
          <Marker 
            key={location.id} 
            position={[location.lat, location.lng]} 
            icon={getLocationIcon(location)}
          >
            <Popup>
              <div className="p-4 max-w-sm">
                <img src={location.imageUrl} alt={location.name} className="w-full h-32 object-cover rounded mb-3" />
                <h3 className="font-bold text-lg mb-2">{location.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{location.type}</p>
                <p className="text-sm font-semibold mb-2">Difficulty: {location.difficulty}</p>
                <p className="text-sm mb-3">{location.description}</p>
                <Button 
                  onClick={() => handleLocationClick(location)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  View Details
                </Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;