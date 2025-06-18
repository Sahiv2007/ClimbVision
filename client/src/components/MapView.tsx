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
  address: string;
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
  
  // Smart map centering: use user location if available, otherwise default to NYC
  const getMapCenter = (): [number, number] => {
    if (userCoordinates) {
      return userCoordinates;
    }
    return [40.7128, -74.0060]; // NYC default
  };

  // Smart zoom level: closer when user location is available
  const getZoomLevel = (): number => {
    if (userCoordinates) {
      return 10; // Close zoom for user location
    }
    return 4; // Wide zoom for default view
  };

  const [mapCenter, setMapCenter] = useState<[number, number]>(getMapCenter());
  const [zoomLevel, setZoomLevel] = useState<number>(getZoomLevel());
  const [, setLocation] = useLocation();

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };
  
  // Generate climbing locations based on user location
  useEffect(() => {
    // Use the user's coordinates if available, or default ones
    const center = userCoordinates || mapCenter;
    
    // All your original Wisconsin climbing locations restored with unique sequential IDs
    const wisconsinLocations: ClimbingLocation[] = [
      {
        id: 1,
        name: "Devil's Lake State Park",
        lat: 43.4221,
        lng: -89.7304,
        type: "Trad Climbing & Bouldering",
        difficulty: "5.3-5.12d",
        description: "Wisconsin's premier climbing destination with 500-foot quartzite bluffs and over 1,600 established routes. Features everything from beginner climbs to challenging multi-pitch routes.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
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
        address: "4200 Park Rd, Wausau, WI 54401",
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
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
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
        address: "W8450 Pewits Nest Rd, Baraboo, WI 53913",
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
        address: "307 Milltown Rd, St. Croix Falls, WI 54024",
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
        address: "1525 Carmel Rd, Hubertus, WI 53033",
        imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
        category: 'outdoor'
      },
      {
        id: 7,
        name: "Lime Kiln Park Boulder A",
        lat: 43.1429,
        lng: -88.0408,
        type: "Bouldering",
        difficulty: "V0",
        description: "3m high clean slab perfect for friction practice; best in early summer when river spray is minimal.",
        address: "N7563 Rustic Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 8,
        name: "Menomonee Park Quarry Face",
        lat: 43.1420,
        lng: -88.0395,
        type: "Sport",
        difficulty: "5.8",
        description: "25m vertical wall with sustained moves; 6 bolt protection keeps it safe for sport climbing practice.",
        address: "W220N7884 Town Line Rd, Menomonee Falls, WI 53051",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 9,
        name: "Boxwood Chimney",
        lat: 43.4350,
        lng: -89.7395,
        type: "Trad",
        difficulty: "5.6",
        description: "Classic 35m chimney route; wide gear essential, excellent introduction to chimney technique.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 10,
        name: "Balanced Rock Wall",
        lat: 43.4353,
        lng: -89.7398,
        type: "Trad",
        difficulty: "5.9",
        description: "Technical 28m route with delicate balance moves; requires precise footwork and confident leading.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 11,
        name: "Peter's Project",
        lat: 43.4355,
        lng: -89.7400,
        type: "Trad",
        difficulty: "5.11a",
        description: "Overhanging 20m route with thin cracks; gear placements are tricky but solid when placed correctly.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 12,
        name: "Thoroughfare",
        lat: 43.4340,
        lng: -89.7380,
        type: "Trad",
        difficulty: "5.8",
        description: "Popular 32m route with continuous crack system; great for practicing gear placement and multi-pitch skills.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 13,
        name: "Upper Diagonal",
        lat: 43.4342,
        lng: -89.7382,
        type: "Trad",
        difficulty: "5.9",
        description: "Challenging 26m diagonal crack; requires good crack technique and mental commitment at the crux.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 14,
        name: "Devil's Doorway",
        lat: 43.4345,
        lng: -89.7385,
        type: "Trad",
        difficulty: "5.10b",
        description: "Iconic 40m multi-pitch route; second pitch crux requires advanced technique and solid gear skills.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 15,
        name: "Old Route (The Diagonal)",
        lat: 43.4348,
        lng: -89.7390,
        type: "Trad",
        difficulty: "5.7",
        description: "Classic 30m face with sparse features; relies on smears and small cams in shallow pockets.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 16,
        name: "Surprise Route",
        lat: 43.4345,
        lng: -89.7387,
        type: "Trad",
        difficulty: "5.10a",
        description: "22m of sustained face climbing, mid-pitch mono-pocket crux; bring doubles of micro gear.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 17,
        name: "Trust Fund Slab",
        lat: 43.4220,
        lng: -89.7140,
        type: "Bouldering",
        difficulty: "V0",
        description: "4m slab with a polished bottom section, perfect for beginners to practice balance.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 18,
        name: "Crooked Man",
        lat: 43.4218,
        lng: -89.7138,
        type: "Bouldering",
        difficulty: "V2",
        description: "Short crimpy problem on an overhung block; mantle topout required.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 19,
        name: "Tombstone Rocks",
        lat: 43.4215,
        lng: -89.7135,
        type: "Bouldering",
        difficulty: "V4",
        description: "Powerful moves culminating in a two-finger pocket topout; pad placement critical.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 20,
        name: "Spin Cycle",
        lat: 43.4212,
        lng: -89.7132,
        type: "Bouldering",
        difficulty: "V5",
        description: "Dynamic moves with a hard lock-off sequence; popular highball with sketchy landing.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 21,
        name: "Monolith Traverse",
        lat: 43.4210,
        lng: -89.7130,
        type: "Bouldering",
        difficulty: "V3",
        description: "Long traverse with sustained difficulty; endurance and technique essential.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 22,
        name: "The Core",
        lat: 43.4208,
        lng: -89.7128,
        type: "Bouldering",
        difficulty: "V6",
        description: "Compression problem requiring core strength; heel hooks and body tension crucial.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 23,
        name: "Solastalgia",
        lat: 43.4205,
        lng: -89.7125,
        type: "Bouldering",
        difficulty: "V7",
        description: "Technical face climbing with small crimps; demanding balance and finger strength.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 24,
        name: "Slab-o-Rama",
        lat: 43.4203,
        lng: -89.7123,
        type: "Bouldering",
        difficulty: "V1",
        description: "Low-angle slab with tricky footwork; builds confidence for slab technique.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 25,
        name: "Skyline Traverse",
        lat: 43.4200,
        lng: -89.7120,
        type: "Bouldering",
        difficulty: "V8",
        description: "Epic 50m traverse requiring endurance and technique; multiple crux sections.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 26,
        name: "The Prow",
        lat: 43.4198,
        lng: -89.7118,
        type: "Bouldering",
        difficulty: "V4",
        description: "Steep prow feature with dynamic moves; requires good core strength and commitment.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 27,
        name: "Blue Mounds Classic",
        lat: 43.4195,
        lng: -89.7115,
        type: "Bouldering",
        difficulty: "V3",
        description: "Well-traveled problem with good holds; excellent warm-up for harder routes.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 28,
        name: "Quartzite Arete",
        lat: 43.4193,
        lng: -89.7113,
        type: "Bouldering",
        difficulty: "V5",
        description: "Sharp arete climb with technical footwork; requires precise body positioning.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 29,
        name: "Golden Hour",
        lat: 43.4190,
        lng: -89.7110,
        type: "Bouldering",
        difficulty: "V6",
        description: "Beautiful evening climb with spectacular sunset views; technical crux sequence.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 30,
        name: "Ice Age Trail Boulder",
        lat: 43.4188,
        lng: -89.7108,
        type: "Bouldering",
        difficulty: "V2",
        description: "Roadside boulder with easy access; popular for quick training sessions.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 31,
        name: "Vertical Endeavors Madison",
        lat: 43.0731,
        lng: -89.4012,
        type: "Gym",
        difficulty: "All levels",
        description: "State-of-the-art indoor climbing facility featuring top rope, lead climbing, and extensive bouldering areas with regular route setting.",
        address: "1506 S Park St, Madison, WI 53715",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 32,
        name: "Adventure Rock Milwaukee",
        lat: 43.0389,
        lng: -87.9065,
        type: "Gym",
        difficulty: "All levels",
        description: "Premier climbing gym with 14,000 sq ft of climbing surface, offering top rope, lead climbing, and bouldering for all skill levels.",
        address: "834 S 5th St, Milwaukee, WI 53204",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 33,
        name: "Boulder & Brews Green Bay",
        lat: 44.5133,
        lng: -88.0133,
        type: "Gym",
        difficulty: "All levels",
        description: "Northeast Wisconsin's premier climbing facility with extensive bouldering and top rope climbing areas.",
        address: "1235 Velp Ave, Green Bay, WI 54303",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 34,
        name: "Climb Zone Appleton",
        lat: 44.2619,
        lng: -88.4154,
        type: "Gym",
        difficulty: "All levels",
        description: "Appleton area's climbing gym with top rope, lead climbing, and bouldering walls for climbers of all abilities.",
        address: "300 Mall Dr, Appleton, WI 54913",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 35,
        name: "Red Point Climbing Eau Claire",
        lat: 44.8113,
        lng: -91.4985,
        type: "Gym",
        difficulty: "All levels",
        description: "Eau Claire's climbing destination featuring top rope and bouldering in a welcoming community atmosphere.",
        address: "105 Garfield Ave, Eau Claire, WI 54701",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 36,
        name: "The Depot Climbing La Crosse",
        lat: 43.8041,
        lng: -91.2396,
        type: "Gym",
        difficulty: "All levels",
        description: "La Crosse's premier climbing facility featuring bouldering, top rope, and lead climbing with expert instruction.",
        address: "1707 Rose St, La Crosse, WI 54603",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 37,
        name: "Momentum Climbing Oshkosh",
        lat: 44.0207,
        lng: -88.5431,
        type: "Gym",
        difficulty: "All levels",
        description: "Oshkosh recreation center with climbing wall facilities and family-oriented climbing programs.",
        address: "1145 W 20th Ave, Oshkosh, WI 54902",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 38,
        name: "Vertical Limit Kenosha",
        lat: 42.7261,
        lng: -87.7845,
        type: "Gym",
        difficulty: "All levels",
        description: "Kenosha's family-friendly climbing gym with bouldering and top rope climbing for all ages.",
        address: "6910 120th Ave, Kenosha, WI 53142",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 39,
        name: "Adventure Rock Brookfield",
        lat: 43.1222,
        lng: -87.9278,
        type: "Gym",
        difficulty: "All levels",
        description: "Full-service climbing gym with top rope, lead climbing, and bouldering. Features youth programs and climbing instruction.",
        address: "4626 N Port Washington Rd, Glendale, WI 53212",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 40,
        name: "Boulders Climbing Gym Downtown Madison",
        lat: 43.0642,
        lng: -89.4012,
        type: "Gym",
        difficulty: "All levels",
        description: "Downtown Madison climbing facility with modern routes and training areas for competitive and recreational climbers.",
        address: "1065 Grand Ave, Sun Prairie, WI 53590",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 41,
        name: "Rock Quest Janesville",
        lat: 42.6819,
        lng: -89.0187,
        type: "Gym",
        difficulty: "All levels",
        description: "Janesville area climbing facility with bouldering and rope climbing in a supportive community environment.",
        address: "2825 N Lexington Dr, Janesville, WI 53545",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 42,
        name: "Summit Rock Wausau",
        lat: 44.9633,
        lng: -89.6301,
        type: "Gym",
        difficulty: "All levels",
        description: "Wausau fitness center with indoor climbing wall and comprehensive fitness programs.",
        address: "1000 Lake View Dr, Wausau, WI 54403",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 43,
        name: "Granite Peak Climbing Stevens Point",
        lat: 44.4778,
        lng: -89.5742,
        type: "Gym",
        difficulty: "All levels",
        description: "Stevens Point climbing facility with challenging routes and a strong community of local climbers.",
        address: "5201 US-10, Stevens Point, WI 54482",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 44,
        name: "Vertical Adventures Wisconsin Dells",
        lat: 43.6532,
        lng: -89.5012,
        type: "Gym",
        difficulty: "All levels",
        description: "Wisconsin Dells area climbing gym with family-friendly atmosphere and routes for beginners to advanced climbers.",
        address: "1570 Wisconsin Dells Pkwy, Wisconsin Dells, WI 53965",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 45,
        name: "Northwood Climbing Superior",
        lat: 46.7833,
        lng: -92.1065,
        type: "Gym",
        difficulty: "All levels",
        description: "Duluth-Superior area climbing gym with diverse routes and bouldering problems for climbers of all levels.",
        address: "1615 Winter St, Superior, WI 54880",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 46,
        name: "Hodag Dome Rhinelander",
        lat: 45.8636,
        lng: -89.7290,
        type: "Gym",
        difficulty: "All levels",
        description: "Rhinelander's climbing destination featuring top rope and bouldering in a welcoming community atmosphere.",
        address: "665 W Kemp St, Rhinelander, WI 54501",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 47,
        name: "Elevation Climbing Burlington",
        lat: 42.8369,
        lng: -88.3442,
        type: "Gym",
        difficulty: "All levels",
        description: "Burlington area climbing gym with diverse route selection and welcoming community atmosphere.",
        address: "540 Milwaukee Ave, Burlington, WI 53105",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 48,
        name: "Rock Steady Watertown",
        lat: 43.3836,
        lng: -88.9034,
        type: "Gym",
        difficulty: "All levels",
        description: "Watertown's climbing gym featuring bouldering and top rope climbing with youth and adult programs.",
        address: "1425 S Church St, Watertown, WI 53094",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 49,
        name: "Badger State Climbing Fond du Lac",
        lat: 43.7730,
        lng: -88.4470,
        type: "Gym",
        difficulty: "All levels",
        description: "Fond du Lac climbing gym with modern equipment and routes for all skill levels.",
        address: "377 N Peters Ave, Fond du Lac, WI 54937",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 50,
        name: "UW-River Falls Climbing Wall",
        lat: 44.8607,
        lng: -92.6237,
        type: "Gym",
        difficulty: "All levels",
        description: "University recreation center with climbing wall and fitness programs.",
        address: "410 S 3rd St, River Falls, WI 54022",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      }
    ];

    // Apply filters to locations
    let filteredLocations = wisconsinLocations.filter(location => {
      // Apply difficulty filter
      if (difficultyFilter) {
        if (difficultyFilter === 'beginner' && !['V0', 'V1', 'V2', '5.1', '5.2', '5.3', '5.4', '5.5'].some(grade => location.difficulty.includes(grade))) {
          return false;
        }
        if (difficultyFilter === 'intermediate' && !['V3', 'V4', 'V5', '5.6', '5.7', '5.8', '5.9'].some(grade => location.difficulty.includes(grade))) {
          return false;
        }
        if (difficultyFilter === 'advanced' && !['V6', 'V7', 'V8', '5.10', '5.11'].some(grade => location.difficulty.includes(grade))) {
          return false;
        }
        if (difficultyFilter === 'expert' && !['V9', 'V10', '5.12', '5.13', '5.14'].some(grade => location.difficulty.includes(grade))) {
          return false;
        }
      }

      // Apply route type filter
      if (routeTypeFilter && routeTypeFilter !== 'gym') {
        return location.type.toLowerCase().includes(routeTypeFilter.toLowerCase());
      }
      if (routeTypeFilter === 'gym') {
        return location.category === 'gym';
      }

      return true;
    });

    // If user location is available, prioritize nearby locations (within 100km)
    if (userCoordinates) {
      const [userLat, userLng] = userCoordinates;
      const nearbyLocations = filteredLocations.filter(location => {
        const distance = calculateDistance(userLat, userLng, location.lat, location.lng);
        return distance <= 100; // Show locations within 100km
      });

      // If we have nearby locations, use them; otherwise show all (user might be traveling)
      if (nearbyLocations.length > 0) {
        filteredLocations = nearbyLocations;
      }
    }

    setLocations(filteredLocations);
  }, [userCity, userCoordinates, mapCenter, difficultyFilter, routeTypeFilter]);

  // Update map center and zoom when user coordinates change
  useEffect(() => {
    setMapCenter(getMapCenter());
    setZoomLevel(getZoomLevel());
  }, [userCoordinates]);

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border">
      <MapContainer center={mapCenter} zoom={zoomLevel} className="w-full h-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ChangeMapView center={mapCenter} />
        
        {/* User location marker */}
        {userCoordinates && (
          <Marker position={userCoordinates} icon={customIcon}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold">Your Location</h3>
                <p className="text-sm">📍 {userCity || 'Current Position'}</p>
                <p className="text-xs text-gray-600">
                  Showing nearby climbing areas within 100km
                </p>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* Climbing location markers */}
        {locations.map((location) => (
          <Marker 
            key={location.id}
            position={[location.lat, location.lng]} 
            icon={getLocationIcon(location)}
          >
            <Popup>
              <div className="p-1 max-w-60">
                <h3 className="font-bold text-base">{location.name}</h3>
                <div className="flex items-center text-xs text-gray-600 mb-1">
                  <span>{location.type}</span>
                  <span className="mx-1">•</span>
                  <span>{location.difficulty}</span>
                </div>
                <p className="text-sm text-gray-800 mb-2 line-clamp-3">{location.description}</p>
                <button 
                  onClick={() => setLocation(`/route/${location.id}`)}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors w-full"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;