import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";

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

// Primary marker icon for climbing locations
const climbingIcon = new Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/9485/9485378.png", 
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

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
  
  // Generate climbing locations based on user location
  useEffect(() => {
    // Use the user's coordinates if available, or default ones
    const center = userCoordinates || mapCenter;
    
    // Generate locations around the center point
    const baseLocations: ClimbingLocation[] = [
      {
        id: 1,
        name: "Granite Wall",
        lat: center[0] + 0.01,
        lng: center[1] + 0.02,
        type: "Bouldering",
        difficulty: "V3-V6",
        description: "A popular granite face with a variety of challenging routes. Great for intermediate climbers looking to improve technique on natural rock.",
        imageUrl: "https://pixabay.com/get/g4a2e91f77b7df8c7de73d0ee5af9a3835a0cac33d143fb2da1ed24fbbbbf40c06ad1d98ece0cd48ce4f19d38a2d4c34b6fa8a42d6fd437ce09e42a5e6147f456_1280.jpg"
      },
      {
        id: 2,
        name: "Sunset Cliffs",
        lat: center[0] - 0.015,
        lng: center[1] + 0.012,
        type: "Sport Climbing",
        difficulty: "5.10a-5.12d",
        description: "Beautiful limestone cliffs with spectacular ocean views. Routes range from beginner to advanced with mostly vertical climbing on positive holds.",
        imageUrl: "https://pixabay.com/get/g57b78d0fad5553644a304bfb56d4ff1bb16acfd85c6aa553d1d6e0b6e62b1aaa06ddcc6dfc2cc9e1fc01f0c1cb7c33a7f5ae2c5a55aea6d578b507e84a196458_1280.jpg"
      },
      {
        id: 3,
        name: "Red Rock Canyon",
        lat: center[0] + 0.02,
        lng: center[1] - 0.025,
        type: "Trad Climbing",
        difficulty: "5.7-5.11b",
        description: "Classic sandstone cracks and faces with excellent protection options. Varied climbing on colorful rock formations with routes for all ability levels.",
        imageUrl: "https://pixabay.com/get/g1a9f62cf95d25a3c3ad8f57d3dc6e9bdc5fbba2c9eff9b0fba2ebc0b8bbef96b8f0fff27b6ed9dfb0a1c8b4a6a38d39f7bc1ba3e5d5cc3a35f5f7b25e7df2af0_1280.jpg"
      },
      {
        id: 4,
        name: "Boulder Peak",
        lat: center[0] - 0.008,
        lng: center[1] - 0.018,
        type: "Bouldering",
        difficulty: "V0-V8",
        description: "An urban bouldering spot with a wide range of problems from easy slabs to challenging overhangs. Great for sessions after work.",
        imageUrl: "https://pixabay.com/get/ga09ef7ebdbedbea73ef4cc4d6a2f2dcea7e29ea7efbfe217a50273a5c59b7a46ccb4d2a8a842ce61aa1e47bbe9dbc59e4eac42b5f1bd2a4f2bf9add4d1a6c4b2_1280.jpg"
      },
      {
        id: 5,
        name: "Eagle Spire",
        lat: center[0] + 0.03,
        lng: center[1] + 0.04,
        type: "Multi-pitch",
        difficulty: "5.9-5.11c",
        description: "Impressive granite spires with long multi-pitch routes that offer spectacular views of the valley. Requires a full day commitment.",
        imageUrl: "https://pixabay.com/get/gc16b761ddde9d21ac3fc3b9c19a4d61c65cfa7abf08a56ac6f9f86fd06eb5c7dbf24f44fcba8ec49f9a5da1c35c8b6e5a0a3efcd7e3e8d09ba0d724b03b2e9d9_1280.jpg"
      }
    ];
    
    // Add additional locations based on city
    if (userCity) {
      let cityLocations: ClimbingLocation[] = [];
      
      // City-specific locations
      if (userCity === "Los Angeles") {
        cityLocations = [
          {
            id: 6,
            name: "Stoney Point",
            lat: center[0] + 0.05,
            lng: center[1] - 0.06,
            type: "Bouldering",
            difficulty: "V0-V10",
            description: "Historic bouldering area in the San Fernando Valley with sandstone formations. Popular for after-work sessions and weekend climbing.",
            imageUrl: "https://pixabay.com/get/g8c79b1c1d9bdcacc6f8aeba30dc75cf9a6e8bd7f9de3e90694aa118e9f28ca32be78be9b08c6f77e9c57a4d9d66c9a5e6c2e1ed30b37c34b969dd90051d8ef43_1280.jpg"
          },
          {
            id: 7,
            name: "Echo Cliffs",
            lat: center[0] - 0.04,
            lng: center[1] + 0.07,
            type: "Sport Climbing",
            difficulty: "5.10a-5.13b",
            description: "Steep limestone cliff with powerful, technical routes. Popular for experienced climbers seeking challenging sport routes near the city.",
            imageUrl: "https://pixabay.com/get/g44c6ff339ef5ec40c56ab9db7b2e8fa73a4e50bfae4b323fbabe2e6fa5c3c17b8c2ac0d92c12a1a6ea80a4057fc6adb59ae1fed7d19c9a13edcceba7cbdd7fd2_1280.jpg"
          }
        ];
      } else if (userCity === "Boulder") {
        cityLocations = [
          {
            id: 8,
            name: "Flagstaff Mountain",
            lat: center[0] + 0.03,
            lng: center[1] - 0.04,
            type: "Bouldering",
            difficulty: "V1-V10",
            description: "Classic boulder field with hundreds of problems on granite blocks. Easy access from downtown Boulder makes it a popular after-work spot.",
            imageUrl: "https://pixabay.com/get/g9ba95d36ca83fd9a6d39c7d31eee4ea6d18f0b4bd9f14a0fff4b79ff4f33ddb07d9a1d0b17e02e4b0c5582db4b780d8b3c45e58a6f5e7f5b7c3e35b8d07a414f_1280.jpg"
          },
          {
            id: 9,
            name: "The Flatirons",
            lat: center[0] - 0.02,
            lng: center[1] + 0.05,
            type: "Trad Climbing",
            difficulty: "5.4-5.12a",
            description: "Iconic sandstone formations with hundreds of multi-pitch routes. Perfect for beginners and experts alike with stunning views of Boulder.",
            imageUrl: "https://pixabay.com/get/gb10a7ac0b15a48b5ef8cd5be8e5825c9a79b16cbcdeb1e11a1c88dbc7c2ce45f79d1d52c9c7d3d462471f18f59fc4f6a6ac4dce1f98e5d62dd9de79c97eeea92_1280.jpg"
          }
        ];
      } else if (userCity === "New York") {
        cityLocations = [
          {
            id: 10,
            name: "The Gunks",
            lat: center[0] + 0.06,
            lng: center[1] - 0.08,
            type: "Trad Climbing",
            difficulty: "5.3-5.13",
            description: "One of the premier climbing destinations in the Northeast with over 1,000 routes on quartz conglomerate cliffs. Known for horizontal roofs and exposure.",
            imageUrl: "https://pixabay.com/get/g8abb0ba3a3cab40f6d9c2fb74aeb28efa02e76f2d43ca5e5851dc55ee0a3fda77d12a58f5ecc7dfce4ef30a4b54c14b4c53cc6c91431f0b88d7c91c0407e75c5_1280.jpg"
          },
          {
            id: 11,
            name: "Rat Rock",
            lat: center[0] - 0.03,
            lng: center[1] + 0.04,
            type: "Bouldering",
            difficulty: "V0-V4",
            description: "Urban bouldering in Central Park. Small but popular spot for NYC climbers to get a quick session in without leaving the city.",
            imageUrl: "https://pixabay.com/get/g0ddf72ad6fb9b9e95d4d74c9621a2a08a7a4e9fafd60f77e36a2f9f06ec5bfbdb3ccabcc0d06cb83dba553f323cea76bcd5af8c387e3a06ab7b51935df2f1da1_1280.jpg"
          }
        ];
      }
      
      setLocations([...baseLocations, ...cityLocations]);
    } else {
      setLocations(baseLocations);
    }
  }, [userCity, userCoordinates, mapCenter]);
  
  // Apply filters to locations
  const filteredLocations = locations.filter(location => {
    // Apply difficulty filter
    if (difficultyFilter) {
      const isMatch = 
        (difficultyFilter === 'beginner' && location.difficulty.includes('V0')) ||
        (difficultyFilter === 'intermediate' && location.difficulty.includes('V3')) ||
        (difficultyFilter === 'advanced' && location.difficulty.includes('V6')) ||
        (difficultyFilter === 'expert' && location.difficulty.includes('V9'));
      if (!isMatch) return false;
    }
    
    // Apply route type filter
    if (routeTypeFilter && !location.type.includes(routeTypeFilter)) {
      return false;
    }
    
    return true;
  });
  
  // Update map center when user coordinates change
  useEffect(() => {
    if (userCoordinates) {
      setMapCenter(userCoordinates);
    }
  }, [userCoordinates]);
  
  // Create debug message to see coords
  const debugMessage = userCoordinates 
    ? `Map centered at: ${userCoordinates[0].toFixed(4)}, ${userCoordinates[1].toFixed(4)}` 
    : "No coordinates set";

  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden shadow-md">
      {/* Debug message */}
      <div className="absolute top-0 left-0 z-10 bg-black/50 text-white text-xs p-1">
        {debugMessage}
      </div>
      
      <MapContainer 
        center={mapCenter} 
        zoom={12} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* This component updates map view when coordinates change */}
        <ChangeMapView center={mapCenter} />
        
        {/* User's location marker */}
        {userCoordinates && (
          <Marker position={userCoordinates} icon={customIcon}>
            <Popup>
              <div className="p-1">
                <h3 className="font-bold">Your Location</h3>
                <p className="text-xs">{userCity || "Home"}</p>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* Climbing location markers */}
        {filteredLocations.map((location) => (
          <Marker 
            key={location.id}
            position={[location.lat, location.lng]} 
            icon={climbingIcon}
          >
            <Popup>
              <div className="p-1 max-w-60">
                <h3 className="font-bold text-base">{location.name}</h3>
                <div className="flex items-center text-xs text-gray-600 mb-1">
                  <span>{location.type}</span>
                  <span className="mx-1">•</span>
                  <span>{location.difficulty}</span>
                </div>
                <img 
                  src={location.imageUrl} 
                  alt={location.name} 
                  className="w-full h-24 object-cover mb-2 rounded" 
                />
                <p className="text-xs mb-2">{location.description}</p>
                <div className="flex justify-end">
                  <Button size="sm" className="text-xs py-1 px-2 h-auto">View Routes</Button>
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