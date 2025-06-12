import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";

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

interface InteractiveMapProps {
  userLocation?: string;
  userCity?: string;
  userCoordinates?: [number, number];
  difficultyFilter?: string | null;
  routeTypeFilter?: string | null;
  searchQuery?: string;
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

// Gym marker icon for indoor climbing gyms
const gymIcon = new Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/2936/2936750.png", 
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

// Component to recenter map when coordinates change
const ChangeView = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

// Default coordinates for various cities
const cityCoordinates: { [key: string]: [number, number] } = {
  "New York": [40.7128, -74.0060],
  "Los Angeles": [34.0522, -118.2437],
  "Boulder": [40.0150, -105.2705],
  "Yosemite": [37.8651, -119.5383],
  "Salt Lake City": [40.7608, -111.8910],
  "Default": [39.8283, -98.5795] // Center of the US
};

const InteractiveMap = ({ 
  userCity, 
  userLocation, 
  userCoordinates,
  difficultyFilter,
  routeTypeFilter,
  searchQuery 
}: InteractiveMapProps) => {
  const [locations, setLocations] = useState<ClimbingLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<ClimbingLocation | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    userCoordinates || 
    (userCity && cityCoordinates[userCity]) || 
    cityCoordinates.Default
  );
  const [zoom, setZoom] = useState(12);
  
  // Generate climbing locations based on the user's location
  useEffect(() => {
    // Calculate actual coordinates based on the user's exact location
    const userLat = userCoordinates ? userCoordinates[0] : mapCenter[0];
    const userLng = userCoordinates ? userCoordinates[1] : mapCenter[1];
    
    // Authentic Wisconsin climbing locations
    const wisconsinOutdoorLocations: ClimbingLocation[] = [
      {
        id: 1,
        name: "Devil's Lake - East Bluff",
        lat: 43.4221,
        lng: -89.7304,
        type: "Trad & Sport",
        difficulty: "5.3-5.12d",
        description: "Wisconsin's premier climbing destination with 500-foot quartzite bluffs and over 1,600 routes.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 10,
        name: "Devil's Lake - West Bluff",
        lat: 43.4195,
        lng: -89.7381,
        type: "Trad & Sport",
        difficulty: "5.4-5.11c",
        description: "Classic quartzite climbing on the west side of Devil's Lake with routes like Congratulations and Angel's Crack.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 11,
        name: "Devil's Lake - South Shore",
        lat: 43.4158,
        lng: -89.7298,
        type: "Trad",
        difficulty: "5.5-5.10d",
        description: "South shore climbing area with excellent traditional routes on solid quartzite.",
        imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 12,
        name: "Devil's Lake - Balanced Rock Wall",
        lat: 43.4201,
        lng: -89.7325,
        type: "Trad & Sport",
        difficulty: "5.6-5.12a",
        description: "Popular wall featuring Balanced Rock Chimney and other classic Devil's Lake routes.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 2,
        name: "Blue Mounds State Park",
        lat: 43.0333,
        lng: -89.8667,
        type: "Bouldering",
        difficulty: "V0-V8",
        description: "Quartzite bouldering with excellent problems and beautiful prairie views.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 3,
        name: "Rib Mountain State Park",
        lat: 44.9275,
        lng: -89.6931,
        type: "Trad Climbing",
        difficulty: "5.4-5.10d",
        description: "Wisconsin's highest peak with quartzite climbing and scenic overlooks.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 4,
        name: "Necedah State Park",
        lat: 44.0306,
        lng: -90.0792,
        type: "Bouldering",
        difficulty: "V1-V6",
        description: "Sandstone bouldering in a peaceful forest setting with diverse problems.",
        imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 5,
        name: "Holy Hill",
        lat: 43.3097,
        lng: -88.3431,
        type: "Bouldering",
        difficulty: "V0-V5",
        description: "Local granite bouldering spot with good training problems close to Milwaukee.",
        imageUrl: "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 6,
        name: "Roche-A-Cri State Park",
        lat: 43.8333,
        lng: -90.0333,
        type: "Sport Climbing",
        difficulty: "5.6-5.11a",
        description: "Sandstone mound with sport routes and excellent beginner-friendly climbing.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 7,
        name: "Gibraltar Rock",
        lat: 43.3833,
        lng: -89.6167,
        type: "Trad Climbing",
        difficulty: "5.5-5.9",
        description: "Classic Wisconsin quartzite climbing with traditional routes and great views.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 13,
        name: "Pewits Nest",
        lat: 43.4833,
        lng: -89.75,
        type: "Sport & Trad",
        difficulty: "5.4-5.11d",
        description: "Scenic sandstone canyon with moderate sport and traditional climbing routes.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 14,
        name: "Lapham Peak",
        lat: 43.0406,
        lng: -88.4036,
        type: "Bouldering",
        difficulty: "V0-V6",
        description: "Small bouldering area closer to Milwaukee with scattered glacial erratics.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      // Wisconsin climbing gyms with exact addresses
      {
        id: 101,
        name: "Adventure Rock Brookfield",
        lat: 43.0642,
        lng: -88.1089,
        type: "Indoor Gym",
        difficulty: "V0-V10",
        description: "21250 W Capitol Dr, Brookfield, WI 53072 - Popular climbing gym with bouldering and rope climbing for all skill levels.",
        imageUrl: "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 102,
        name: "Adventure Rock Milwaukee",
        lat: 43.0544,
        lng: -87.9158,
        type: "Indoor Gym",
        difficulty: "V0-V12",
        description: "2240 N Commerce St, Milwaukee, WI 53212 - Full-service climbing gym with routes for beginners to advanced climbers.",
        imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 103,
        name: "Milwaukee Turners Climbing Gym",
        lat: 43.0456,
        lng: -87.9179,
        type: "Indoor Gym",
        difficulty: "5.5-5.12d",
        description: "1034 N Vel R. Phillips Ave, Milwaukee, WI 53203 - Historic climbing gym with traditional and modern climbing walls.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 104,
        name: "Apex Climbing Gym",
        lat: 43.0117,
        lng: -88.2342,
        type: "Indoor Gym",
        difficulty: "V0-V8",
        description: "655 N Brookfield Rd, Waukesha, WI 53186 - Modern climbing facility with comprehensive training areas and community programs.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      }
    ];

    // Now all locations (outdoor + gyms) are in the wisconsinOutdoorLocations array
    const allLocations = wisconsinOutdoorLocations;
    console.log('Total locations loaded:', allLocations.length);
    
    // Add city-specific locations if available
    if (userCity) {
      const citySpecificLocations: {[key: string]: ClimbingLocation[]} = {
        "Los Angeles": [
          {
            id: 6,
            name: "Stoney Point",
            lat: userCoordinates ? userCoordinates[0] + 0.05 : 34.27,
            lng: userCoordinates ? userCoordinates[1] - 0.06 : -118.6,
            type: "Bouldering",
            difficulty: "V0-V10",
            description: "Historic bouldering area in the San Fernando Valley with sandstone formations. Popular for after-work sessions and weekend climbing.",
            imageUrl: "https://pixabay.com/get/g8c79b1c1d9bdcacc6f8aeba30dc75cf9a6e8bd7f9de3e90694aa118e9f28ca32be78be9b08c6f77e9c57a4d9d66c9a5e6c2e1ed30b37c34b969dd90051d8ef43_1280.jpg"
          },
          {
            id: 7,
            name: "Echo Cliffs",
            lat: userCoordinates ? userCoordinates[0] - 0.04 : 34.11,
            lng: userCoordinates ? userCoordinates[1] + 0.07 : -118.92,
            type: "Sport Climbing",
            difficulty: "5.10a-5.13b",
            description: "Steep limestone cliff with powerful, technical routes. Popular for experienced climbers seeking challenging sport routes near the city.",
            imageUrl: "https://pixabay.com/get/g44c6ff339ef5ec40c56ab9db7b2e8fa73a4e50bfae4b323fbabe2e6fa5c3c17b8c2ac0d92c12a1a6ea80a4057fc6adb59ae1fed7d19c9a13edcceba7cbdd7fd2_1280.jpg"
          }
        ],
        "Boulder": [
          {
            id: 8,
            name: "Flagstaff Mountain",
            lat: userCoordinates ? userCoordinates[0] + 0.03 : 40.00,
            lng: userCoordinates ? userCoordinates[1] - 0.04 : -105.3,
            type: "Bouldering",
            difficulty: "V1-V10",
            description: "Classic boulder field with hundreds of problems on granite blocks. Easy access from downtown Boulder makes it a popular after-work spot.",
            imageUrl: "https://pixabay.com/get/g9ba95d36ca83fd9a6d39c7d31eee4ea6d18f0b4bd9f14a0fff4b79ff4f33ddb07d9a1d0b17e02e4b0c5582db4b780d8b3c45e58a6f5e7f5b7c3e35b8d07a414f_1280.jpg"
          },
          {
            id: 9,
            name: "The Flatirons",
            lat: userCoordinates ? userCoordinates[0] - 0.02 : 39.99,
            lng: userCoordinates ? userCoordinates[1] + 0.05 : -105.29,
            type: "Trad Climbing",
            difficulty: "5.4-5.12a",
            description: "Iconic sandstone formations with hundreds of multi-pitch routes. Perfect for beginners and experts alike with stunning views of Boulder.",
            imageUrl: "https://pixabay.com/get/gb10a7ac0b15a48b5ef8cd5be8e5825c9a79b16cbcdeb1e11a1c88dbc7c2ce45f79d1d52c9c7d3d462471f18f59fc4f6a6ac4dce1f98e5d62dd9de79c97eeea92_1280.jpg"
          }
        ],
        "New York": [
          {
            id: 10,
            name: "The Gunks",
            lat: userCoordinates ? userCoordinates[0] + 0.06 : 41.74,
            lng: userCoordinates ? userCoordinates[1] - 0.08 : -74.19,
            type: "Trad Climbing",
            difficulty: "5.3-5.13",
            description: "One of the premier climbing destinations in the Northeast with over 1,000 routes on quartz conglomerate cliffs. Known for horizontal roofs and exposure.",
            imageUrl: "https://pixabay.com/get/g8abb0ba3a3cab40f6d9c2fb74aeb28efa02e76f2d43ca5e5851dc55ee0a3fda77d12a58f5ecc7dfce4ef30a4b54c14b4c53cc6c91431f0b88d7c91c0407e75c5_1280.jpg"
          },
          {
            id: 11,
            name: "Rat Rock",
            lat: userCoordinates ? userCoordinates[0] - 0.03 : 40.77,
            lng: userCoordinates ? userCoordinates[1] + 0.04 : -73.97,
            type: "Bouldering",
            difficulty: "V0-V4",
            description: "Urban bouldering in Central Park. Small but popular spot for NYC climbers to get a quick session in without leaving the city.",
            imageUrl: "https://pixabay.com/get/g0ddf72ad6fb9b9e95d4d74c9621a2a08a7a4e9fafd60f77e36a2f9f06ec5bfbdb3ccabcc0d06cb83dba553f323cea76bcd5af8c387e3a06ab7b51935df2f1da1_1280.jpg"
          }
        ],
        "Yosemite": [
          {
            id: 12,
            name: "El Capitan",
            lat: userCoordinates ? userCoordinates[0] + 0.07 : 37.73,
            lng: userCoordinates ? userCoordinates[1] - 0.09 : -119.64,
            type: "Big Wall",
            difficulty: "5.9-5.13d",
            description: "The most famous big wall in the world. 3,000 feet of vertical granite with classic routes like The Nose and Freerider.",
            imageUrl: "https://pixabay.com/get/g93eadaf9428cbb24f3f7e2f0a50cce4efec9c51a98ea1ae65a2e8e8a67c53e8aca1acbb4e09cccbf2d81d4ec1b92a2835b5d18f9b83e5fa4beb4aa86de68f50e_1280.jpg"
          },
          {
            id: 13,
            name: "Camp 4 Boulders",
            lat: userCoordinates ? userCoordinates[0] - 0.05 : 37.74,
            lng: userCoordinates ? userCoordinates[1] + 0.06 : -119.6,
            type: "Bouldering",
            difficulty: "V0-V10",
            description: "Historic bouldering area where many climbing techniques were developed. Smooth granite problems with a rich climbing history.",
            imageUrl: "https://pixabay.com/get/g1fad9be9879b456f37eaf5d31fc5a56e7a6e8edab4e3cde0cdd85adcfcd9a4dcc44c6c9ecabf89fd0b17580f62ab6ee67cc9b1e9fd7cc0a1232e2e39a10aa4b0_1280.jpg"
          }
        ]
      };
      
      // Add city-specific locations if they exist
      if (userCity && citySpecificLocations[userCity]) {
        setLocations([...allLocations, ...citySpecificLocations[userCity]]);
      } else {
        setLocations(allLocations);
      }
    } else {
      setLocations(allLocations);
    }
  }, [userCity, mapCenter]);

  console.log('Current locations state:', locations);
  
  // Filter locations based on search and filter settings
  const filteredLocations = locations.filter(location => {
    // Apply search query filter
    if (searchQuery && !location.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !location.type.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !location.difficulty.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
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
    if (routeTypeFilter && routeTypeFilter !== 'all' && !location.type.toLowerCase().includes(routeTypeFilter.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  console.log('Filtered locations:', filteredLocations);
  
  // Update the center when user changes location
  useEffect(() => {
    if (userCoordinates) {
      setMapCenter(userCoordinates);
    } else if (userCity && cityCoordinates[userCity]) {
      setMapCenter(cityCoordinates[userCity]);
    }
  }, [userCity, userCoordinates]);
  
  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden shadow-md">
      <MapContainer 
        center={mapCenter} 
        zoom={zoom} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <ChangeView center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* User's location marker */}
        {userCoordinates && (
          <Marker position={userCoordinates} icon={customIcon}>
            <Popup>
              <div className="p-1">
                <h3 className="font-bold">Your Location</h3>
                <p className="text-xs">{userCity || userLocation || "Home"}</p>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* Climbing location markers */}
        {filteredLocations.map((location) => (
            <Marker 
              key={location.id}
              position={[location.lat, location.lng]} 
              icon={location.type === "Indoor Gym" ? gymIcon : climbingIcon}
              eventHandlers={{
                click: () => {
                  setSelectedLocation(location);
                }
              }}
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

export default InteractiveMap;