import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Info, X } from "lucide-react";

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

interface ClimbingMapProps {
  userLocation?: string;
  userCity?: string;
}

const ClimbingMap = ({ userLocation, userCity }: ClimbingMapProps) => {
  const [selectedLocation, setSelectedLocation] = useState<ClimbingLocation | null>(null);
  const [locations, setLocations] = useState<ClimbingLocation[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  
  // Generate some sample climbing locations based on the user's location
  useEffect(() => {
    // In a real app, these would come from an API based on the user's location
    const mockLocations: ClimbingLocation[] = [
      {
        id: 1,
        name: "Granite Wall",
        lat: 34.05,
        lng: -118.25,
        type: "Bouldering",
        difficulty: "V3-V6",
        description: "A popular granite face with a variety of challenging routes. Great for intermediate climbers looking to improve technique on natural rock.",
        imageUrl: "https://pixabay.com/get/g4a2e91f77b7df8c7de73d0ee5af9a3835a0cac33d143fb2da1ed24fbbbbf40c06ad1d98ece0cd48ce4f19d38a2d4c34b6fa8a42d6fd437ce09e42a5e6147f456_1280.jpg"
      },
      {
        id: 2,
        name: "Sunset Cliffs",
        lat: 34.06,
        lng: -118.24,
        type: "Sport Climbing",
        difficulty: "5.10a-5.12d",
        description: "Beautiful limestone cliffs with spectacular ocean views. Routes range from beginner to advanced with mostly vertical climbing on positive holds.",
        imageUrl: "https://pixabay.com/get/g57b78d0fad5553644a304bfb56d4ff1bb16acfd85c6aa553d1d6e0b6e62b1aaa06ddcc6dfc2cc9e1fc01f0c1cb7c33a7f5ae2c5a55aea6d578b507e84a196458_1280.jpg"
      },
      {
        id: 3,
        name: "Red Rock Canyon",
        lat: 34.03,
        lng: -118.27,
        type: "Trad Climbing",
        difficulty: "5.7-5.11b",
        description: "Classic sandstone cracks and faces with excellent protection options. Varied climbing on colorful rock formations with routes for all ability levels.",
        imageUrl: "https://pixabay.com/get/g1a9f62cf95d25a3c3ad8f57d3dc6e9bdc5fbba2c9eff9b0fba2ebc0b8bbef96b8f0fff27b6ed9dfb0a1c8b4a6a38d39f7bc1ba3e5d5cc3a35f5f7b25e7df2af0_1280.jpg"
      },
      {
        id: 4,
        name: "Boulder Peak",
        lat: 34.04,
        lng: -118.23,
        type: "Bouldering",
        difficulty: "V0-V8",
        description: "An urban bouldering spot with a wide range of problems from easy slabs to challenging overhangs. Great for sessions after work.",
        imageUrl: "https://pixabay.com/get/ga09ef7ebdbedbea73ef4cc4d6a2f2dcea7e29ea7efbfe217a50273a5c59b7a46ccb4d2a8a842ce61aa1e47bbe9dbc59e4eac42b5f1bd2a4f2bf9add4d1a6c4b2_1280.jpg"
      },
      {
        id: 5,
        name: "Eagle Spire",
        lat: 34.07,
        lng: -118.22,
        type: "Multi-pitch",
        difficulty: "5.9-5.11c",
        description: "Impressive granite spires with long multi-pitch routes that offer spectacular views of the valley. Requires a full day commitment.",
        imageUrl: "https://pixabay.com/get/gc16b761ddde9d21ac3fc3b9c19a4d61c65cfa7abf08a56ac6f9f86fd06eb5c7dbf24f44fcba8ec49f9a5da1c35c8b6e5a0a3efcd7e3e8d09ba0d724b03b2e9d9_1280.jpg"
      }
    ];
    
    // Add some location-based variation if user has set location
    if (userCity || userLocation) {
      const citySpecificLocations: {[key: string]: ClimbingLocation[]} = {
        "Los Angeles": [
          {
            id: 6,
            name: "Stoney Point",
            lat: 34.27,
            lng: -118.6,
            type: "Bouldering",
            difficulty: "V0-V10",
            description: "Historic bouldering area in the San Fernando Valley with sandstone formations. Popular for after-work sessions and weekend climbing.",
            imageUrl: "https://pixabay.com/get/g8c79b1c1d9bdcacc6f8aeba30dc75cf9a6e8bd7f9de3e90694aa118e9f28ca32be78be9b08c6f77e9c57a4d9d66c9a5e6c2e1ed30b37c34b969dd90051d8ef43_1280.jpg"
          },
          {
            id: 7,
            name: "Echo Cliffs",
            lat: 34.11,
            lng: -118.92,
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
            lat: 40.00,
            lng: -105.3,
            type: "Bouldering",
            difficulty: "V1-V10",
            description: "Classic boulder field with hundreds of problems on granite blocks. Easy access from downtown Boulder makes it a popular after-work spot.",
            imageUrl: "https://pixabay.com/get/g9ba95d36ca83fd9a6d39c7d31eee4ea6d18f0b4bd9f14a0fff4b79ff4f33ddb07d9a1d0b17e02e4b0c5582db4b780d8b3c45e58a6f5e7f5b7c3e35b8d07a414f_1280.jpg"
          },
          {
            id: 9,
            name: "The Flatirons",
            lat: 39.99,
            lng: -105.29,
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
            lat: 41.74,
            lng: -74.19,
            type: "Trad Climbing",
            difficulty: "5.3-5.13",
            description: "One of the premier climbing destinations in the Northeast with over 1,000 routes on quartz conglomerate cliffs. Known for horizontal roofs and exposure.",
            imageUrl: "https://pixabay.com/get/g8abb0ba3a3cab40f6d9c2fb74aeb28efa02e76f2d43ca5e5851dc55ee0a3fda77d12a58f5ecc7dfce4ef30a4b54c14b4c53cc6c91431f0b88d7c91c0407e75c5_1280.jpg"
          },
          {
            id: 11,
            name: "Rat Rock",
            lat: 40.77,
            lng: -73.97,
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
            lat: 37.73,
            lng: -119.64,
            type: "Big Wall",
            difficulty: "5.9-5.13d",
            description: "The most famous big wall in the world. 3,000 feet of vertical granite with classic routes like The Nose and Freerider.",
            imageUrl: "https://pixabay.com/get/g93eadaf9428cbb24f3f7e2f0a50cce4efec9c51a98ea1ae65a2e8e8a67c53e8aca1acbb4e09cccbf2d81d4ec1b92a2835b5d18f9b83e5fa4beb4aa86de68f50e_1280.jpg"
          },
          {
            id: 13,
            name: "Camp 4 Boulders",
            lat: 37.74,
            lng: -119.6,
            type: "Bouldering",
            difficulty: "V0-V10",
            description: "Historic bouldering area where many climbing techniques were developed. Smooth granite problems with a rich climbing history.",
            imageUrl: "https://pixabay.com/get/g1fad9be9879b456f37eaf5d31fc5a56e7a6e8edab4e3cde0cdd85adcfcd9a4dcc44c6c9ecabf89fd0b17580f62ab6ee67cc9b1e9fd7cc0a1232e2e39a10aa4b0_1280.jpg"
          }
        ]
      };
      
      // Add city-specific locations if they exist
      if (userCity && citySpecificLocations[userCity]) {
        setLocations([...mockLocations, ...citySpecificLocations[userCity]]);
      } else {
        setLocations(mockLocations);
      }
    } else {
      setLocations(mockLocations);
    }
  }, [userCity, userLocation]);
  
  // Function to handle clicking on a location pin
  const handlePinClick = (location: ClimbingLocation) => {
    setSelectedLocation(location);
  };
  
  // Close the location details panel
  const closeDetails = () => {
    setSelectedLocation(null);
  };
  
  return (
    <div className="relative h-[300px] rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 shadow-md" ref={mapRef}>
      {/* Map with proper Google Maps style background */}
      <div className="absolute inset-0">
        <img 
          src={userCity === "New York" 
            ? "https://pixabay.com/get/g46c75dafffab8a2be752bddd8ad7eea3c6621dc022e2c4c0a22b10dae9c2a3b39cf7b1ae66d4d9c58b09cb1ef881d8d48b2f65323bf5e65eb0d6ad33eb8c6661_1280.jpg"
            : userCity === "Los Angeles"
            ? "https://pixabay.com/get/gdc6a5da22b2c6be11b8a5e69a87cfd8cf780beae05ccbe6e32f8addbfaad7ee83aaaad06ffdadafa4433ac1f6b39e3fdfa57b7f5e2fcc6a09c76c217c41bb8ae_1280.jpg"
            : userCity === "Boulder" || userCity === "Yosemite"
            ? "https://pixabay.com/get/g1d6e13bad5bdda8fb8a6e06d0f75647c14cc2242ddbaa9a0ed1599dd5fd4c04e80d34e1e7af2fbef17c29ca2e2ccf09f6e83bf8bfbf8d96343a2ac3be25e1fad_1280.jpg"
            : "https://pixabay.com/get/g45a9f38da8e7defdce9f7d2339ee3fb4c87f2deb30bd1b34d1d54649e2c8a1b64e71d91f64f5c1b89d6d16ac3a1f8cbfa156ddd6c0accc1b6ac6baecf33a8cf5_1280.jpg"}
          alt="Map of climbing areas" 
          className="w-full h-full object-cover"
        />
        
        {/* Map terrain overlay to make it look like a topographic map */}
        <div className="absolute inset-0">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <filter id="topo-filter">
              <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="3" seed="1" />
              <feDisplacementMap in="SourceGraphic" scale="5" />
            </filter>
            <rect width="100%" height="100%" fill="none" fillOpacity="0.1" filter="url(#topo-filter)" />
          </svg>
        </div>
        
        {/* Map grid overlay */}
        <div className="absolute inset-0 bg-black/5" style={{
          backgroundImage: 'linear-gradient(to right, rgba(200, 200, 200, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(200, 200, 200, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>
        
        {/* Roads and paths */}
        <div className="absolute inset-0">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" strokeLinecap="round">
            <path d="M 50,150 C 100,50 150,250 300,150" stroke="rgba(255,255,255,0.4)" strokeWidth="3" fill="none" />
            <path d="M 10,100 C 200,100 250,250 350,200" stroke="rgba(255,255,255,0.5)" strokeWidth="2" fill="none" />
            <path d="M 200,10 C 200,100 150,200 250,290" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" />
          </svg>
        </div>
      </div>
      
      {/* Location Markers */}
      {locations.map((location) => (
        <div 
          key={location.id}
          className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110"
          style={{ 
            // In a real app, these would be calculated from actual lat/lng
            left: `${(location.lng + 118.27) * 300 + Math.random() * 50 + 25}px`, 
            top: `${(location.lat - 34.03) * 500 + Math.random() * 50 + 100}px`
          }}
          onClick={() => handlePinClick(location)}
        >
          <div className="bg-primary text-white rounded-full p-1 shadow-lg">
            <MapPin className="h-6 w-6" />
          </div>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 -translate-y-1 mb-1 w-max">
            <div className="bg-white dark:bg-gray-800 px-2 py-1 rounded-md text-xs font-medium shadow-md whitespace-nowrap">
              {location.name}
            </div>
          </div>
        </div>
      ))}
      
      {/* Location Detail Panel */}
      {selectedLocation && (
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-4">
          <Card className="w-full max-w-md relative">
            <button 
              className="absolute top-2 right-2 p-1 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 z-10"
              onClick={closeDetails}
            >
              <X className="h-5 w-5" />
            </button>
            <div className="h-36 overflow-hidden">
              <img 
                src={selectedLocation.imageUrl} 
                alt={selectedLocation.name} 
                className="w-full h-full object-cover" 
              />
            </div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{selectedLocation.name}</h3>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <span>{selectedLocation.type}</span>
                    <span className="mx-2">•</span>
                    <span>{selectedLocation.difficulty}</span>
                  </div>
                </div>
                <div className="pill bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                  2.3 miles away
                </div>
              </div>
              <p className="text-sm mb-3">{selectedLocation.description}</p>
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline">
                  Directions
                </Button>
                <Button size="sm">
                  View Routes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ClimbingMap;