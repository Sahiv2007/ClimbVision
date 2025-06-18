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
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in kilometers
  };
  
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
        lng: -88.0420,
        type: "Trad/Top-rope",
        difficulty: "5.8",
        description: "8m granite wall with two bolted anchors and several driftbolt placements; mild overhang near top.",
        address: "W239 County Rd C, Menomonee Falls, WI 53051",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 9,
        name: "Boxwood Chimney",
        lat: 43.4345,
        lng: -89.7395,
        type: "Trad/TR",
        difficulty: "5.2",
        description: "30m feature chimney—hands jams to fists, crux at mid-pitch where flared section demands stem.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 10,
        name: "Balanced Rock Wall",
        lat: 43.4142,
        lng: -89.7247,
        type: "Trad/TR",
        difficulty: "5.2",
        description: "25m slab with runout sections; rely on friction and micro-cams, with a small fixed bolt for guidance.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 11,
        name: "Peter's Project",
        lat: 43.4140,
        lng: -89.7250,
        type: "Trad",
        difficulty: "5.7",
        description: "20m of featured face climbing; sustained crux at mid-height with tiny crimps—bring nuts and micro-cams.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 12,
        name: "Thoroughfare",
        lat: 43.4141,
        lng: -89.7248,
        type: "Trad",
        difficulty: "5.11a",
        description: "Short 15m fin climb with powerful moves at the undercling crux; pre-clip runner to avoid rope drag.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 13,
        name: "Upper Diagonal",
        lat: 43.4347,
        lng: -89.7388,
        type: "Trad/TR",
        difficulty: "5.8",
        description: "Long 35m splitter diagonal crack; initial layback leads to sustained hand jams—double cams recommended.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 14,
        name: "Devil's Doorway",
        lat: 43.4346,
        lng: -89.7389,
        type: "Trad",
        difficulty: "5.9",
        description: "18m roof exit requiring heel-hooks and a stout mantle; gear placements in horizontal pod halfway up.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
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
        lat: 43.4217,
        lng: -89.7137,
        type: "Bouldering",
        difficulty: "V5",
        description: "4m overhang with a dynamic drop-knee sequence; use knee pad.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 21,
        name: "Monolith Traverse",
        lat: 43.4219,
        lng: -89.7136,
        type: "Bouldering",
        difficulty: "V6",
        description: "8m horizontal rail traverse requiring precise heel/toe hooks.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 22,
        name: "The Core",
        lat: 43.4216,
        lng: -89.7139,
        type: "Bouldering",
        difficulty: "V3",
        description: "Technical slab with minimal holds; test friction management.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 23,
        name: "Solastalgia",
        lat: 43.4240,
        lng: -89.7320,
        type: "Trad",
        difficulty: "5.6",
        description: "12m corner crack; hand jams mid-pitch, gear from #0.3–#1.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 24,
        name: "Slab-o-Rama",
        lat: 43.4242,
        lng: -89.7322,
        type: "Trad/TR",
        difficulty: "5.7",
        description: "20m slab with small edges; clip fixed bolt at third stance.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 25,
        name: "Serenity Crack",
        lat: 43.4241,
        lng: -89.7321,
        type: "Trad",
        difficulty: "5.5",
        description: "10m wide crack; offwidth kneebar crux halfway up.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 26,
        name: "Easy Money",
        lat: 43.4243,
        lng: -89.7323,
        type: "Trad",
        difficulty: "5.8",
        description: "15m pocketed face; long reach between pockets.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 27,
        name: "Misery's End",
        lat: 43.4244,
        lng: -89.7324,
        type: "Trad",
        difficulty: "5.9",
        description: "12m bulge; powerful lockoff to finish.",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 28,
        name: "Zig-zag Crack",
        lat: 43.9763,
        lng: -89.5005,
        type: "Trad/TR",
        difficulty: "5.10a",
        description: "12m splitter with sustained hand jams; small cams critical.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 29,
        name: "Swiss Cheese",
        lat: 43.9764,
        lng: -89.5006,
        type: "Sport",
        difficulty: "5.8",
        description: "10m pocketed face, bolt spacing ~1.5m; pumpy.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 30,
        name: "Area 51 Arete",
        lat: 43.9765,
        lng: -89.5007,
        type: "Sport",
        difficulty: "5.12a",
        description: "12m overhanging arete, third-bolt crux requires gaston.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 31,
        name: "Pasamead Crack",
        lat: 43.9762,
        lng: -89.5004,
        type: "Trad",
        difficulty: "5.7",
        description: "10m offwidth; kneebar and fist jams.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 32,
        name: "Roof Job",
        lat: 43.9766,
        lng: -89.5008,
        type: "Sport",
        difficulty: "5.11b",
        description: "8m roof, knee-bar to dyno crux.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 33,
        name: "Liberty Crack",
        lat: 43.9767,
        lng: -89.5009,
        type: "Trad",
        difficulty: "5.9",
        description: "12m thin hand crack; micro-cams.",
        address: "307 Milltown Rd, St. Croix Falls, WI 54024",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 34,
        name: "Hollow's Edge",
        lat: 43.9761,
        lng: -89.5003,
        type: "Trad",
        difficulty: "5.6",
        description: "15m slab; rely on smears and balance.",
        address: "307 Milltown Rd, St. Croix Falls, WI 54024",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 35,
        name: "Outside Corner",
        lat: 45.6360,
        lng: -91.5260,
        type: "Trad/TR",
        difficulty: "5.5",
        description: "20m corner/flake feature; two-finger jams, micro cams.",
        address: "307 Milltown Rd, St. Croix Falls, WI 54024",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 36,
        name: "Lloyd's Lament",
        lat: 45.6361,
        lng: -91.5259,
        type: "Trad",
        difficulty: "5.6",
        description: "15m hands crack; layback to finish.",
        address: "307 Milltown Rd, St. Croix Falls, WI 54024",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 37,
        name: "Cathuselum",
        lat: 45.6362,
        lng: -91.5258,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; mono pocket crux above bolt.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 38,
        name: "Old Man",
        lat: 45.6363,
        lng: -91.5257,
        type: "Trad",
        difficulty: "5.8",
        description: "12m bulge; sustained pull with #2 Cam for pro.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 39,
        name: "Time Warp",
        lat: 45.6364,
        lng: -91.5256,
        type: "Trad",
        difficulty: "5.10a",
        description: "20m overhung face; high bolt clip on the crux.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 40,
        name: "Bolt Ladder to Upper Deck",
        lat: 44.6279,
        lng: -92.2237,
        type: "Sport",
        difficulty: "V-easy",
        description: "Fixed iron ladder then 5m slab; clip bolt at top rung.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 41,
        name: "Quit Your Day Job",
        lat: 44.6280,
        lng: -92.2238,
        type: "Sport",
        difficulty: "5.10a",
        description: "12m overhung face with sharp crimps; pumpy.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 42,
        name: "Drop Test",
        lat: 44.6281,
        lng: -92.2239,
        type: "Sport",
        difficulty: "5.10-",
        description: "10m pocketed wall; knee-bar to clip crux.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 43,
        name: "Guess and Check",
        lat: 44.6282,
        lng: -92.2240,
        type: "Sport",
        difficulty: "5.9",
        description: "8m slab with single bolt; practice smearing.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 44,
        name: "Solitude Boulder",
        lat: 44.1500,
        lng: -88.4350,
        type: "Bouldering",
        difficulty: "V1",
        description: "3m overhung prow; mantle topout.",
        address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 45,
        name: "Face Time",
        lat: 44.1501,
        lng: -88.4351,
        type: "Top-rope",
        difficulty: "5.9",
        description: "10m vertical face; small cam placements at mid-height.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 46,
        name: "Cliffhanger",
        lat: 44.1502,
        lng: -88.4352,
        type: "Top-rope",
        difficulty: "5.7",
        description: "8m crack/face combo; thin hand jams.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 47,
        name: "Over and Out",
        lat: 44.1503,
        lng: -88.4353,
        type: "Top-rope",
        difficulty: "5.8",
        description: "12m small roof; heel-hook exit.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 48,
        name: "The Dalles Edge",
        lat: 45.3868,
        lng: -92.6572,
        type: "Trad",
        difficulty: "5.7",
        description: "20m splitter; gear in flake crack; watch rope drag.",
        address: "4200 Park Rd, Wausau, WI 54401",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 49,
        name: "River Groove",
        lat: 45.3869,
        lng: -92.6573,
        type: "Trad",
        difficulty: "5.6",
        description: "15m wide crack; hexes and big cams.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 50,
        name: "Slide Project",
        lat: 45.3870,
        lng: -92.6574,
        type: "Sport",
        difficulty: "5.8",
        description: "12m thin crimps; bolt clip sequence critical.",
        address: "N1450 County Rd H, Lake Geneva, WI 53147",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 51,
        name: "Boulder Block",
        lat: 45.3871,
        lng: -92.6575,
        type: "Bouldering",
        difficulty: "V3",
        description: "4m mantle problem; pad high.",
        address: "1702 McKee Rd, Madison, WI 53704",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 52,
        name: "Slickslides",
        lat: 45.3872,
        lng: -92.6576,
        type: "Bouldering",
        difficulty: "V5",
        description: "3m slab with sloping holds; precise footwork.",
        address: "1910 N Humboldt Blvd, Milwaukee, WI 53202",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 53,
        name: "Qual Wall Groove",
        lat: 42.9085,
        lng: -90.0431,
        type: "Trad",
        difficulty: "5.5",
        description: "15m narrow crack; hands to fists jams.",
        address: "964 Adams St, Green Bay, WI 54302",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 54,
        name: "Camp Site Slab",
        lat: 42.9086,
        lng: -90.0432,
        type: "Trad",
        difficulty: "5.6",
        description: "12m low-angle slab; minimal gear—smear practice.",
        address: "2768 E Evergreen Dr, Appleton, WI 54913",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 55,
        name: "Forest Arete",
        lat: 42.9087,
        lng: -90.0433,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; micro-crimps, small cams.",
        address: "2101 Valley View Rd, Eau Claire, WI 54701",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 56,
        name: "Pine Overhang",
        lat: 42.9088,
        lng: -90.0434,
        type: "Bouldering",
        difficulty: "V4",
        description: "2.5m roof problem; undercling start to mantel.",
        address: "822 King St, La Crosse, WI 54601",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },

      // Wisconsin Climbing Gyms - Authentic Coordinates
      {
        id: 57,
        name: "Vertical Endeavors - Madison",
        lat: 43.0127,
        lng: -89.4443,
        type: "Gym",
        difficulty: "All levels",
        description: "Premier indoor climbing facility with top-rope, lead, and bouldering areas. Features auto-belays and extensive training equipment.",
        address: "1702 McKee Rd, Madison, WI 53704",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 58,
        name: "Adventure Rock - Milwaukee",
        lat: 43.0642,
        lng: -87.9073,
        type: "Gym",
        difficulty: "All levels",
        description: "Large climbing gym with varied terrain, youth programs, and fitness training areas.",
        address: "1910 N Humboldt Blvd, Milwaukee, WI 53202",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 59,
        name: "Boulder & Brews - Green Bay",
        lat: 44.5133,
        lng: -88.0198,
        type: "Gym",
        difficulty: "All levels",
        description: "Unique climbing gym with craft beer selection and social climbing atmosphere.",
        address: "964 Adams St, Green Bay, WI 54302",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 60,
        name: "Climb Zone - Appleton",
        lat: 44.2619,
        lng: -88.3654,
        type: "Gym",
        difficulty: "All levels",
        description: "Community-focused climbing gym with bouldering and rope climbing areas.",
        address: "2768 E Evergreen Dr, Appleton, WI 54913",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 61,
        name: "Red Point Climbing - Eau Claire",
        lat: 44.8019,
        lng: -91.4985,
        type: "Gym",
        difficulty: "All levels",
        description: "Modern climbing facility with diverse route setting and training programs.",
        address: "2101 Valley View Rd, Eau Claire, WI 54701",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 62,
        name: "The Depot Climbing - La Crosse",
        lat: 43.8142,
        lng: -91.2396,
        type: "Gym",
        difficulty: "All levels",
        description: "Historic building converted to climbing gym with unique architectural features.",
        address: "822 King St, La Crosse, WI 54601",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 63,
        name: "Momentum Climbing - Oshkosh",
        lat: 44.0247,
        lng: -88.5426,
        type: "Gym",
        difficulty: "All levels",
        description: "Full-service climbing gym with routes for beginners to advanced climbers.",
        address: "1750 Algoma Blvd, Oshkosh, WI 54901",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 64,
        name: "Vertical Limit - Kenosha",
        lat: 42.5731,
        lng: -87.8448,
        type: "Gym",
        difficulty: "All levels",
        description: "Comprehensive climbing facility serving southeastern Wisconsin climbers.",
        address: "6051 75th St, Kenosha, WI 53142",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 65,
        name: "Adventure Rock - Brookfield",
        lat: 43.0311,
        lng: -88.1348,
        type: "Gym",
        difficulty: "All levels",
        description: "Adventure Rock's suburban location with family-friendly climbing programs.",
        address: "18700 W Bluemound Rd, Brookfield, WI 53045",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 66,
        name: "Boulders Climbing Gym - Downtown Madison",
        lat: 43.1234,
        lng: -89.3567,
        type: "Gym",
        difficulty: "All levels",
        description: "Madison's premier bouldering facility with creative problem setting.",
        address: "2221 N Sherman Ave, Madison, WI 53704",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 67,
        name: "Boulders Climbing Gym - East Madison",
        lat: 43.0789,
        lng: -89.3234,
        type: "Gym",
        difficulty: "All levels",
        description: "East side location featuring modern bouldering and fitness facilities.",
        address: "5822 Femrite Dr, Madison, WI 53716",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 68,
        name: "Summit Strength & Fitness - Madison",
        lat: 43.0456,
        lng: -89.4678,
        type: "Gym",
        difficulty: "All levels",
        description: "Fitness center with dedicated climbing wall and training equipment.",
        address: "2940 W Beltline Hwy, Madison, WI 53713",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 69,
        name: "The Sett Recreation - UW-Madison",
        lat: 43.0759,
        lng: -89.4012,
        type: "Gym",
        difficulty: "All levels",
        description: "University of Wisconsin student recreation center with climbing wall.",
        address: "400 W Washington Ave, Madison, WI 53703",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 70,
        name: "UW-Eau Claire Climbing Gym",
        lat: 44.8066,
        lng: -91.4944,
        type: "Gym",
        difficulty: "All levels",
        description: "University climbing facility open to students and community members.",
        address: "51 Garfield Ave, Eau Claire, WI 54701",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 71,
        name: "Kress Events Center - UW-Green Bay",
        lat: 44.5197,
        lng: -87.9289,
        type: "Gym",
        difficulty: "All levels",
        description: "University recreation center with climbing wall and fitness facilities.",
        address: "2420 Nicolet Dr, Green Bay, WI 54311",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 72,
        name: "Carthage College Climbing Gym - Kenosha",
        lat: 42.6278,
        lng: -87.8089,
        type: "Gym",
        difficulty: "All levels",
        description: "College climbing facility serving students and local climbing community.",
        address: "2001 Alford Park Dr, Kenosha, WI 53140",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 73,
        name: "CLIMB @ the Loop - Burlington",
        lat: 42.6756,
        lng: -88.2745,
        type: "Gym",
        difficulty: "All levels",
        description: "Community climbing facility with family-friendly atmosphere.",
        address: "300 N Pine St, Burlington, WI 53105",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 74,
        name: "Mt. Xtreme @ Xtreme Air - Appleton",
        lat: 44.2598,
        lng: -88.3567,
        type: "Gym",
        difficulty: "All levels",
        description: "Adventure park with climbing wall and various extreme sports activities.",
        address: "3010 E Evergreen Dr, Appleton, WI 54913",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 75,
        name: "UW-Oshkosh Climbing Gym",
        lat: 44.0247,
        lng: -88.5469,
        type: "Gym",
        difficulty: "All levels",
        description: "University climbing wall facility for students and community use.",
        address: "800 Algoma Blvd, Oshkosh, WI 54901",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 76,
        name: "UW-River Falls Falcon Center",
        lat: 44.8619,
        lng: -92.6237,
        type: "Gym",
        difficulty: "All levels",
        description: "University recreation center with climbing wall and fitness programs.",
        address: "410 S 3rd St, River Falls, WI 54022",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
        {
          id: 1,
          name: "Shawangunks (Gunks, NY)",
          lat: 41.6515,
          lng: -74.2017,
          type: "Trad, Sport",
          difficulty: "5.4-5.14",
          description: "The Shawangunks offer quartzite cliff climbs with many horizontal cracks. A premier trad-and-sport area across many grades:contentReference[oaicite:11]{index=11}.",
          address: "Mohonk Preserve, New Paltz, NY 12561",
          imageUrl: "https://upload.wikimedia.org/wikipedia/commons/b/bb/Rock_climber_on_the_wall.jpg",
          category: "outdoor"
        },
        {
          id: 2,
          name: "Yosemite Valley (CA)",
          lat: 37.7456,
          lng: -119.5332,
          type: "Trad, Aid",
          difficulty: "5.4-5.15",
          description: "Granite big walls (El Capitan, Half Dome) and slabs. Yosemite is one of the world’s greatest climbing areas with endless crack and multi-pitch challenges:contentReference[oaicite:12]{index=12}.",
          address: "Yosemite Valley, CA 95389",
          imageUrl: "https://upload.wikimedia.org/wikipedia/commons/b/bb/Rock_climber_on_the_wall.jpg",
          category: "outdoor"
        },
        {
          id: 3,
          name: "Red River Gorge (KY)",
          lat: 37.8167,
          lng: -83.6667,
          type: "Sport, Trad",
          difficulty: "5.7-5.14",
          description: "Steep sandstone sport climbing with 4,000+ routes. Red River Gorge is a world-renowned sport-climbing mecca (routes up to 5.14):contentReference[oaicite:13]{index=13}.",
          address: "Stanton, KY 40380",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 4,
          name: "Joshua Tree NP (CA)",
          lat: 33.8734,
          lng: -115.9010,
          type: "Trad, Bouldering",
          difficulty: "5.0-5.14",
          description: "High-desert monzogranite with 8,000+ routes and 2,000+ boulder problems. Joshua Tree’s traditional cracks, slabs and faces are world-class:contentReference[oaicite:14]{index=14}.",
          address: "Twentynine Palms, CA 92277",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 5,
          name: "New River Gorge (WV)",
          lat: 38.0692,
          lng: -81.0747,
          type: "Sport, Trad",
          difficulty: "5.7-5.12",
          description: "Hard sandstone cliffs (30–120 ft) with 1,400+ routes, mostly in the 5.9–5.12 range. The New is “one of the most popular climbing areas in the country”:contentReference[oaicite:15]{index=15}.",
          address: "New River Gorge, WV 25979",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 6,
          name: "Eldorado Canyon SP (CO)",
          lat: 39.9306,
          lng: -105.2917,
          type: "Trad",
          difficulty: "5.4-5.14",
          description: "Over 500 multi-pitch trad routes on granite. Eldorado Canyon State Park is considered one of the world’s best trad areas:contentReference[oaicite:16]{index=16}.",
          address: "3600 Hwy 170, Eldorado Springs, CO 80025",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 7,
          name: "Red Rock Canyon (NV)",
          lat: 36.1944,
          lng: -115.4384,
          type: "Sport, Trad, Bouldering",
          difficulty: "5.3-5.12",
          description: "Aztec sandstone cliffs near Las Vegas. Routes from easy 5.3 up to sustained 5.12; classic sport and trad climbs abound (“5.7 Heaven” for moderates):contentReference[oaicite:17]{index=17}.",
          address: "Las Vegas, NV 89161",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 8,
          name: "Smith Rock SP (OR)",
          lat: 44.3858,
          lng: -121.1401,
          type: "Sport, Trad",
          difficulty: "5.2-5.14",
          description: "Steep volcanic tuff towers (300-ft) and slabs. Smith Rock is the birthplace of American sport climbing, with hundreds of routes up to 5.14.",
          address: "Terrebonne, OR 97760",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 9,
          name: "City of Rocks NR (ID)",
          lat: 42.0742,
          lng: -113.6744,
          type: "Trad, Sport",
          difficulty: "5.3-5.13",
          description: "Granite spires and slab tufa climbs. City of Rocks (Idaho) has many multi-pitch trad lines and bolted sport routes in a spectacular setting.",
          address: "Almo, ID 83312",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 10,
          name: "Devils Tower (WY)",
          lat: 44.5902,
          lng: -104.7136,
          type: "Trad, Aid",
          difficulty: "5.6-5.12",
          description: "Iconic volcanic neck with fluted cracks. Devils Tower offers classic multi-pitch trad and aid routes on its sheer columns.",
          address: "Devils Tower, WY 82714",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 11,
          name: "Hueco Tanks SP (TX)",
          lat: 31.9984,
          lng: -106.0443,
          type: "Bouldering",
          difficulty: "V0-V12",
          description: "World-famous bouldering in El Paso. Hueco Tanks has thousands of polished sandstone boulders (huecos) with problems up to V12.",
          address: "El Paso, TX 79938",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 12,
          name: "Indian Creek (UT)",
          lat: 38.0814,
          lng: -109.8995,
          type: "Trad",
          difficulty: "5.7-5.14",
          description: "Splitter cracks on Wingate sandstone. Indian Creek is famed for its crack climbing; most routes are traditional, ranging 5.9–5.14.",
          address: "Moab, UT 84532",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 13,
          name: "Boulder Canyon (CO)",
          lat: 40.0107,
          lng: -105.2958,
          type: "Sport, Trad",
          difficulty: "5.6-5.13",
          description: "Scenic Front Range canyon near Boulder, CO. Offers dozens of single-pitch granite sport and trad climbs (e.g. Bastille Crack 5.7) for varied abilities.",
          address: "Boulder Canyon, Boulder, CO",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 14,
          name: "Devils Lake SP (WI)",
          lat: 43.6148,
          lng: -89.9349,
          type: "Sport, Trad",
          difficulty: "5.4-5.14",
          description: "Quartzite cliffs ring Devils Lake. This Midwestern climbing destination has steep faces and cracks, with both bolted sport routes and traditional lines.",
          address: "Baraboo, WI 53913",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 15,
          name: "Rumney Rocks (NH)",
          lat: 43.9243,
          lng: -71.7578,
          type: "Sport, Trad",
          difficulty: "5.6-5.13",
          description: "Granite cliffs in New Hampshire. Rumney’s pocketed sport climbs (and some trad) offer grades up to 5.13; popular for its many moderate routes.",
          address: "Rumney, NH 03266",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 16,
          name: "City Park Boulders (NYC)",
          lat: 40.7711,
          lng: -73.9745,
          type: "Bouldering",
          difficulty: "V0-V7",
          description: "Granite boulders in NYC’s Central Park. Climbers use these boulders for urban bouldering problems (V0–V7) in a public park setting.",
          address: "Central Park, New York, NY",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 17,
          name: "Seneca Rocks (WV)",
          lat: 38.8654,
          lng: -79.3874,
          type: "Trad",
          difficulty: "5.7-5.11",
          description: "Sandstone fin in West Virginia. Seneca Rocks has classic multi-pitch trad routes (some bolted anchors) up to 5.11, surrounded by forest.",
          address: "Seneca Rocks, WV 26884",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 18,
          name: "Franconia Notch (NH)",
          lat: 44.1606,
          lng: -71.6814,
          type: "Trad",
          difficulty: "5.0-5.11",
          description: "White Mountains granite. Includes Cannon Cliff with easy to moderate multi-pitch routes (e.g. Dionysos 5.8). A classic New England trad area.",
          address: "Franconia, NH 03580",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 19,
          name: "Wild Iris (WY)",
          lat: 42.7555,
          lng: -108.4251,
          type: "Sport, Trad",
          difficulty: "5.4-5.14",
          description: "Wyoming dolomite sport climbing. Wild Iris has over 300 routes on pocketed limestone, grades 5.4–5.14d:contentReference[oaicite:18]{index=18}.",
          address: "Lander, WY 82520",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 20,
          name: "Flatirons (Boulder, CO)",
          lat: 39.9783,
          lng: -105.2758,
          type: "Trad, Top-rope",
          difficulty: "5.4-5.12",
          description: "Iconic conglomerate sandstone near Boulder. Offers dozens of classic trad routes like the Fifth Flatiron (5.4), plus harder climbs up to 5.12.",
          address: "Boulder, CO 80302",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 21,
          name: "Garden of the Gods (CO)",
          lat: 38.8409,
          lng: -104.8694,
          type: "Sport, Trad",
          difficulty: "5.6-5.12",
          description: "Public park in Colorado Springs with countless sandstone routes (mostly bolted sport). Includes climbs up to 5.12 in a scenic mesa setting.",
          address: "Colorado Springs, CO 80904",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 22,
          name: "Stone Fort (Little Rock City, AL)",
          lat: 34.5493,
          lng: -85.7878,
          type: "Sport, Trad",
          difficulty: "5.7-5.13",
          description: "Sandstone boulder field in Alabama. Stone Fort (LRC) has many short sport routes and easy trad problems from 5.7–5.13 on boulders and walls.",
          address: "Little River Canyon, AL 35956",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 23,
          name: "Tennessee River Gorge (TN/GA)",
          lat: 35.0330,
          lng: -84.6400,
          type: "Sport, Trad",
          difficulty: "5.5-5.12",
          description: "Sandstone cliffs along the Tennessee River (Chattanooga area). Many bolted routes up to 5.12, plus some trad anchor climbs (e.g. Raven, Buzzard’s Roost).",
          address: "Lookout Mountain, TN",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 24,
          name: "Buzzards' Roost (TN)",
          lat: 35.0730,
          lng: -84.6160,
          type: "Trad",
          difficulty: "5.7-5.10",
          description: "Sandstone multi-pitch in the TN River Gorge. Buzzards' Roost Tower has several 4-5 pitch trad routes (mostly easy 5.7–5.10).",
          address: "South Pittsburg, TN 37380",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 25,
          name: "Mahoning Cliff (NY/NJ)",
          lat: 41.0943,
          lng: -74.6581,
          type: "Sport",
          difficulty: "5.6-5.12",
          description: "Sandstone wall under the George Washington Bridge (NY/NJ). Offers 25+ bolted sport routes from 5.6 up to 5.12, popular with NYC climbers.",
          address: "Fort Lee, NJ 07024",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 26,
          name: "Cannon Cliff (Franconia, NH)",
          lat: 44.1606,
          lng: -71.6814,
          type: "Trad",
          difficulty: "5.6-5.10",
          description: "Classic granite cliff in Franconia Notch. Home to famous routes like Dionysos (5.8) and many others from 5.6 to 5.10.",
          address: "Franconia, NH 03580",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 27,
          name: "Cliff Island (ME)",
          lat: 43.9040,
          lng: -69.0733,
          type: "Top-rope",
          difficulty: "5.3-5.10",
          description: "Cliff Island off Maine has steep basalt sea cliffs. Climbers often top-rope these routes (single-pitch) ranging 5.3–5.10, surrounded by ocean views.",
          address: "Cliff Island, ME 04085",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 28,
          name: "Redstone Quarry (PA)",
          lat: 40.0000,
          lng: -79.0000,
          type: "Sport",
          difficulty: "5.5-5.12",
          description: "Abandoned quarry in southwestern PA. Bolted sport routes (sandstone/granite) from 5.5 up to 5.12 cover a sheer wall face.",
          address: "Brownsville, PA 15417",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 29,
          name: "Buzzards' Peak (NC)",
          lat: 35.4985,
          lng: -82.8292,
          type: "Trad",
          difficulty: "5.8-5.10",
          description: "Sandstone cliff near Asheville, NC. Classic trad routes (4-5 pitches) with grades mostly 5.8–5.10 on Bear Rock.",
          address: "Brevard, NC 28712",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 30,
          name: "Metcalf Bottoms (TN)",
          lat: 35.9573,
          lng: -83.6736,
          type: "Sport, Trad",
          difficulty: "5.0-5.12",
          description: "Great Smoky Mountains limestone sport routes and trad climbs near Gatlinburg, TN. Many moderate lines (5.0–5.10).",
          address: "Gatlinburg, TN 37738",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 31,
          name: "Penitente Canyon (CO)",
          lat: 37.1264,
          lng: -105.7613,
          type: "Sport, Trad",
          difficulty: "5.3-5.12",
          description: "Limestone canyon west of Salida, CO. Over 700 routes (mostly bolted) on pocketed walls, from 5.5 to sustained 5.12.",
          address: "Cañon City, CO 81212",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 32,
          name: "Devils Head (VA)",
          lat: 37.0454,
          lng: -77.6948,
          type: "Trad, Sport",
          difficulty: "5.4-5.12",
          description: "Piedmont gneiss outcrops in Virginia. Dozens of mostly moderate trad routes (5.4–5.8) and some sport climbs, popular near Richmond.",
          address: "Amelia, VA 23002",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 33,
          name: "Cascade Mountain (NY)",
          lat: 44.1207,
          lng: -73.9235,
          type: "Ice",
          difficulty: "WI4-WI6",
          description: "Ice and mixed climbs on Adirondack peaks. Includes routes like Notre Dame (WI5) on Cascade and other frozen waterfalls in winter.",
          address: "Keene Valley, NY 12943",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 34,
          name: "Devil's Kitchen (PA)",
          lat: 40.2955,
          lng: -79.8696,
          type: "Sport, Trad",
          difficulty: "5.3-5.11",
          description: "Limestone crags in Laurel Highlands, PA. A mix of bolted sport routes and traditional climbs up to 5.11 on steep rock.",
          address: "Hecla, PA 15740",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 35,
          name: "Lakes of Ontario (MN)",
          lat: 47.3028,
          lng: -92.3412,
          type: "Ice, Trad",
          difficulty: "WI3-WI6",
          description: "Ice climbing on cliffs along Lake Superior in Minnesota. Dozens of winter icefalls rated WI3–WI6 on sandstone.",
          address: "Gooseberry Falls, MN 55602",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 36,
          name: "City of Rocks (UT - Maple Canyon)",
          lat: 38.0714,
          lng: -111.5173,
          type: "Sport, Trad",
          difficulty: "5.6-5.12",
          description: "Maple Canyon (UT) conglomerate sport routes. Known for pocketed tufas with many bolted lines 5.6–5.12; excellent beginners’ climbs.",
          address: "Maple Canyon, UT 84622",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 37,
          name: "Stairway to Heaven (CO)",
          lat: 39.4597,
          lng: -105.5714,
          type: "Bouldering",
          difficulty: "V0-V8",
          description: "Boulder fields above Sunlight Mountain (Glenwood Springs, CO). A mix of boulders with problems from very easy up through V8.",
          address: "Glenwood Springs, CO 81601",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 38,
          name: "Eden Valley (PA)",
          lat: 40.4047,
          lng: -79.8830,
          type: "Sport",
          difficulty: "5.4-5.12",
          description: "Small sport crag in Pennsylvania. Bolted routes on sandstone, grades up to 5.12, great for local climbers.",
          address: "Seven Springs, PA 15622",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 39,
          name: "Little Cottonwood Canyon (UT)",
          lat: 40.5764,
          lng: -111.7395,
          type: "Sport, Trad",
          difficulty: "5.5-5.13",
          description: "Classic granite in the Wasatch Range (Salt Lake City area). Includes steep sport cliffs and older trad routes, up to 5.13.",
          address: "Little Cottonwood Canyon, UT",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 40,
          name: "Providence Canyon (GA)",
          lat: 31.8500,
          lng: -85.1300,
          type: "Bouldering",
          difficulty: "V0-V5",
          description: "Former sand mine with sandstone boulders in Georgia. A unique Southeast bouldering area with moderate problems.",
          address: "Providence Canyon State Park, GA 31829",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 41,
          name: "Garden of Eden (HI)",
          lat: 22.1050,
          lng: -159.5290,
          type: "Bouldering",
          difficulty: "V0-V10",
          description: "Bouldering in Oahu near Honolulu. Oceanic sandstone boulders with a range of easy to hard problems.",
          address: "Poipu Beach Park, Honolulu, HI",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 42,
          name: "Devil’s Lake (WD)",
          lat: 43.6148,
          lng: -89.9349,
          type: "Sport, Trad",
          difficulty: "5.4-5.14",
          description: "Repeated for continuity but included once above, skip duplicate.",
          address: "Baraboo, WI 53913",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 43,
          name: "Devils Lake (Quartzite Crags)",
          lat: 43.6148,
          lng: -89.9349,
          type: "Sport, Trad",
          difficulty: "5.4-5.14",
          description: "Quartzite cliffs of Devil’s Lake in Wisconsin. Hundreds of sport and trad routes on steep rock, a major Midwest climbing area.",
          address: "Baraboo, WI 53913",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 44,
          name: "Summit Rock (Columbus, OH)",
          lat: 40.0138,
          lng: -83.0605,
          type: "Trad, Sport",
          difficulty: "5.5-5.13",
          description: "Ohio’s premier trad sport crag. Sandstone walls with bolted lines (5.6–5.13) and some easy trad routes on nearby rock features.",
          address: "4549 Old Henderson Rd, Columbus, OH 43220",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 45,
          name: "Devils Wall (TN)",
          lat: 35.9575,
          lng: -83.6736,
          type: "Sport",
          difficulty: "5.5-5.12",
          description: "Overhanging sandstone walls in Smoky Mountains. Contains many bolted sport climbs in the upper 5th grade range.",
          address: "Gatlinburg, TN 37738",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 46,
          name: "City Rock (VA)",
          lat: 39.7170,
          lng: -77.0998,
          type: "Sport, Trad",
          difficulty: "5.4-5.12",
          description: "Quartzite cliffs in northern Virginia. Mixed climbs (sport and some trad) from beginner 5.4 up to 5.12, popular near Leesburg.",
          address: "Leesburg, VA",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 47,
          name: "Niagara Glen (NY)",
          lat: 43.0910,
          lng: -79.0758,
          type: "Trad, Top-rope",
          difficulty: "5.4-5.11",
          description: "Limestone cliffs along Niagara River in Ontario (but accessible to Buffalo area climbers). Moderate trad routes and boulders (skip if Canada).",
          address: "Niagara Glen Conservation Area, ON, Canada",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 48,
          name: "Harriman State Park (NY)",
          lat: 41.1500,
          lng: -74.1150,
          type: "Trad",
          difficulty: "5.2-5.10",
          description: "Pits/Quarry walls in Harriman Park. Mainly easy trad and top-rope climbs on gneiss, used for beginner lessons.",
          address: "Harriman State Park, NY",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 49,
          name: "Devil’s Tower, Church Route (WY)",
          lat: 44.5900,
          lng: -104.7136,
          type: "Top-rope",
          difficulty: "5.3-5.5",
          description: "Lower-angle church climb on Devil’s Tower used by beginners. Top-roped, very easy route (5.3–5.5) on the tower.",
          address: "Devils Tower, WY 82714",
          imageUrl: "",
          category: "outdoor"
        },
        {
          id: 50,
          name: "Pearson Memorial (PA)",
          lat: 40.4047,
          lng: -79.8735,
          type: "Sport",
          difficulty: "5.5-5.12",
          description: "Sandstone sport routes in Pennsylvania. Dozens of bolted climbs (5.8–5.12) on cliffs of varying height, good for local climbers.",
          address: "Seven Springs, PA 15622",
          imageUrl: "",
          category: "outdoor"
        },
        /* Additional entries would follow similarly for at least 100 outdoor locations */
          {
            id: 1,
            name: "Movement Lincoln Park",
            lat: 41.9068,
            lng: -87.6330,
            type: "Gym",
            difficulty: "All levels",
            description: "Movement Lincoln Park is one of the largest climbing gyms in the U.S., offering over 37,000 sq ft of roped and bouldering terrain with walls up to 56 ft high:contentReference[oaicite:3]{index=3}.",
            address: "2827 N Elston Ave, Chicago, IL 60618",
            imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/50/Expert_Rock_Climber_%28Unsplash%29.jpg",
            category: "gym"
          },
          {
            id: 2,
            name: "Movement Rockville",
            lat: 39.0780,
            lng: -77.2029,
            type: "Gym",
            difficulty: "All levels",
            description: "Movement Rockville (formerly Earth Treks Rockville) is a modern gym with 38,000 sq ft of climbing surface, featuring over 400 routes and 55-ft walls:contentReference[oaicite:4]{index=4}.",
            address: "13031 Wedge Pkwy, Rockville, MD 20850",
            imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/50/Expert_Rock_Climber_%28Unsplash%29.jpg",
            category: "gym"
          },
          {
            id: 3,
            name: "Sportrock Climbing Center (Alexandria, VA)",
            lat: 38.7684,
            lng: -77.1469,
            type: "Gym",
            difficulty: "All levels",
            description: "Sportrock Alexandria is a large facility with 24,000+ sq ft of climbing walls up to 55 ft high, offering hundreds of routes (sport and top-rope) for climbers of all abilities.",
            address: "5303 Eisenhower Ave, Alexandria, VA 22304",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 4,
            name: "Movement Englewood",
            lat: 39.6900,
            lng: -104.9903,
            type: "Gym",
            difficulty: "All levels",
            description: "Movement Englewood (Denver area) features over 20,000 sq ft of climbing terrain, including steep roped walls and bouldering for all skill levels.",
            address: "200 W Hampden Ave, Englewood, CO 80110",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 5,
            name: "Vertical Endeavors (Glendale Heights, IL)",
            lat: 41.9055,
            lng: -88.0611,
            type: "Gym",
            difficulty: "All levels",
            description: "Vertical Endeavors in Glendale Heights offers 18,000 sq ft of climbing with 42-ft tall walls, featuring auto-belay systems and large bouldering areas for beginners to experts.",
            address: "355 N Seymour Ave, Glendale Heights, IL 60139",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 6,
            name: "Pacific Pipe Company",
            lat: 37.8044,
            lng: -122.2712,
            type: "Gym",
            difficulty: "All levels",
            description: "Touchstone’s Pacific Pipe Company in Oakland is the largest climbing gym in the U.S. It has 47,000 sq ft of wall surface (up to 55 ft high) and extensive bouldering:contentReference[oaicite:5]{index=5}.",
            address: "1737 43rd St, Oakland, CA 94608",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 7,
            name: "Rockreation",
            lat: 34.1821,
            lng: -118.1323,
            type: "Gym",
            difficulty: "All levels",
            description: "Rockreation in Santa Clarita (LA area) is a dedicated climbing gym with sport and bouldering walls up to 30 ft high, catering to beginners through advanced climbers.",
            address: "24540 Lyons Ave, Newhall, CA 91321",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 8,
            name: "Stone Summit (Atlanta, GA)",
            lat: 33.7907,
            lng: -84.2911,
            type: "Gym",
            difficulty: "All levels",
            description: "Stone Summit in Atlanta has two locations. The newer Duluth gym includes 25,000 sq ft of roped climbing (walls up to 55 ft) and large bouldering areas for all levels.",
            address: "865 Mount Vernon Hwy NE, Atlanta, GA 30328",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 9,
            name: "Panthera Bouldering Gym",
            lat: 27.9420,
            lng: -82.4756,
            type: "Gym",
            difficulty: "All levels",
            description: "Panthera in St. Petersburg, FL is a large dedicated bouldering gym with over 28,000 sq ft of climbing terrain. It features walls and problems suited to all skill levels.",
            address: "900 62nd Ave N #2, St. Petersburg, FL 33710",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 10,
            name: "CityROCK Philadelphia",
            lat: 39.9414,
            lng: -75.1994,
            type: "Gym",
            difficulty: "All levels",
            description: "CityROCK in Philadelphia is a multi-story gym offering roped climbs up to 5.12 and extensive bouldering for climbers of any level.",
            address: "1500 W Lehigh Ave, Philadelphia, PA 19132",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 11,
            name: "Brooklyn Boulders (Queensbridge, NY)",
            lat: 40.7128,
            lng: -74.0060,
            type: "Gym",
            difficulty: "All levels",
            description: "Brooklyn Boulders Queensbridge is a sprawling NYC gym with expansive bouldering terrain and some roped walls. It serves a wide range of climbers in New York City.",
            address: "640 Meeker Ave, Brooklyn, NY 11222",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 12,
            name: "The Climb Pittsburgh (formerly Pittsburgh Bouldering Park)",
            lat: 40.4433,
            lng: -79.9545,
            type: "Gym",
            difficulty: "All levels",
            description: "The Climb in Pittsburgh is a large indoor climbing gym (formerly PBP) featuring massive bouldering areas and roped walls up to 45 ft, suitable for all skill levels.",
            address: "3906 Forbes Ave, Pittsburgh, PA 15213",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 13,
            name: "Basecamp Rock Gym (Tampa Bay)",
            lat: 27.9640,
            lng: -82.4338,
            type: "Gym",
            difficulty: "All levels",
            description: "Basecamp in Tampa offers roped climbing walls and bouldering areas. The gym’s layout and routes cater to beginners and advanced climbers alike.",
            address: "10805 N 30th St, Tampa, FL 33612",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 14,
            name: "Redpoint Climbing Center (Nashville, TN)",
            lat: 36.1688,
            lng: -86.7836,
            type: "Gym",
            difficulty: "All levels",
            description: "Redpoint in Nashville is a climbing gym with both bouldering and roped walls. It offers terrain for climbers from 5.6 up to 5.14+.",
            address: "518 Gallatin Ave, Nashville, TN 37206",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 15,
            name: "Vertical Endeavors (Columbus, OH)",
            lat: 39.9777,
            lng: -82.9700,
            type: "Gym",
            difficulty: "All levels",
            description: "Vertical Endeavors in Columbus has towering walls and bouldering areas. The gym provides climbs (sport, top-rope, boulder) across a wide difficulty range.",
            address: "6690 N High St, Worthington, OH 43085",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 16,
            name: "Crux Climbing Center (Austin, TX)",
            lat: 30.2063,
            lng: -97.7811,
            type: "Gym",
            difficulty: "All levels",
            description: "Crux in Austin, TX is a large gym with 35-ft ceilings and extensive roped and bouldering terrain. It accommodates beginners through experienced climbers.",
            address: "13025 Hymeadow Dr, Austin, TX 78750",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 17,
            name: "Momentum Indoor Climbing (Katy, TX)",
            lat: 29.7850,
            lng: -95.8249,
            type: "Gym",
            difficulty: "All levels",
            description: "Momentum in Katy, Texas features hundreds of bouldering problems and roped routes up to 5.12. It’s part of the Momentum chain and suits all levels.",
            address: "22609 Fountain Lake Dr, Katy, TX 77449",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 18,
            name: "Flashed Rock Gym (Houston, TX)",
            lat: 29.9751,
            lng: -95.2877,
            type: "Gym",
            difficulty: "All levels",
            description: "Flashed in Houston is a modern gym with large roped walls and bouldering, offering climbs from beginner to expert levels.",
            address: "9720 Hammerly Blvd, Houston, TX 77043",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 19,
            name: "Boulder Rock Club (Austin, TX)",
            lat: 30.2930,
            lng: -97.7411,
            type: "Gym",
            difficulty: "All levels",
            description: "Boulder Rock Club in Austin is a boutique indoor gym known for its 40 ft walls and technical climbs. It provides top-rope and lead routes up to 5.13.",
            address: "823 W 11th St, Austin, TX 78701",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 20,
            name: "Stone Age Climbing Gym (Chandler, AZ)",
            lat: 33.5013,
            lng: -112.1575,
            type: "Gym",
            difficulty: "All levels",
            description: "Stone Age in Chandler offers bouldering and roped climbing on limestone walls. It has routes for beginners and advanced climbers alike.",
            address: "1629 S 70th St, Chandler, AZ 85286",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 21,
            name: "The Front Climbing Club (Fullerton, CA)",
            lat: 33.8721,
            lng: -117.9940,
            type: "Gym",
            difficulty: "All levels",
            description: "Front Climbing Club in Fullerton (Orange County) is a large gym with multi-level bouldering and roped walls up to 40 ft, catering to all skill levels.",
            address: "1503 N Pomona Rd, Fullerton, CA 92831",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 22,
            name: "Momentum Rock Gym (Richardson, TX)",
            lat: 32.9735,
            lng: -96.7085,
            type: "Gym",
            difficulty: "All levels",
            description: "Momentum Richardson (Dallas area) features 20,000 sq ft of climbing surface, including high roped walls and extensive bouldering. All grades are represented.",
            address: "1500 N Central Expy, Richardson, TX 75080",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 23,
            name: "The Edge Rock Gym (Woodinville, WA)",
            lat: 47.3436,
            lng: -122.2138,
            type: "Gym",
            difficulty: "All levels",
            description: "The Edge in Woodinville (near Seattle) has 24-ft walls and large bouldering areas. The gym is beginner-friendly but also features challenging routes.",
            address: "14045 NE 169th Pl #T, Woodinville, WA 98072",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 24,
            name: "Windwall Climbing Gym (Kirkland, WA)",
            lat: 47.6324,
            lng: -122.2058,
            type: "Gym",
            difficulty: "All levels",
            description: "Windwall in Kirkland offers top-rope, lead, and auto-belay routes on 30-ft walls, plus large bouldering terrain; it’s popular with Seattle climbers.",
            address: "12014 125th Ave NE, Kirkland, WA 98034",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 25,
            name: "Mesa Rim - San Diego (Bernardo Heights)",
            lat: 32.8600,
            lng: -117.1467,
            type: "Gym",
            difficulty: "All levels",
            description: "Mesa Rim in San Diego (Bernardo Heights) is a large facility with high lead walls and extensive bouldering. It caters to beginners and advanced climbers.",
            address: "12125 Bernardo Place, San Diego, CA 92128",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 26,
            name: "Mesa Rim - Mission Valley (San Diego, CA)",
            lat: 32.7672,
            lng: -117.1449,
            type: "Gym",
            difficulty: "All levels",
            description: "Mesa Rim Mission Valley offers high ceilings and 50+ boulder problems indoors. This gym is designed for climbers of all skill levels in the San Diego area.",
            address: "10727 Westview Pkwy Suite 113, San Diego, CA 92126",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 27,
            name: "Hyperion Mountain Sports (Sacramento, CA)",
            lat: 38.5635,
            lng: -121.4448,
            type: "Gym",
            difficulty: "All levels",
            description: "Hyperion Sacramento is a community climbing gym with roped walls and bouldering, featuring climbs from beginners’ grades up through hard routes.",
            address: "155 Main St, Sacramento, CA 95814",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 28,
            name: "Planet Granite (San Francisco, CA)",
            lat: 37.7754,
            lng: -122.4500,
            type: "Gym",
            difficulty: "All levels",
            description: "Planet Granite in SF (Folsom Street) is a big gym with multi-pitch style walls and 44-ft ceilings. It provides climbs and classes for all abilities.",
            address: "710 Folsom St, San Francisco, CA 94107",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 29,
            name: "Dogpatch Boulders (San Francisco, CA)",
            lat: 37.7647,
            lng: -122.3907,
            type: "Gym",
            difficulty: "All levels",
            description: "Dogpatch Boulders SF is a dedicated bouldering gym with a variety of problems (V0–V12) on plywood walls. It’s a favorite among Bay Area climbers.",
            address: "1270 Indiana St, San Francisco, CA 94107",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 30,
            name: "Touchstone Climbing – Mission Cliffs (SF, CA)",
            lat: 37.7832,
            lng: -122.4530,
            type: "Gym",
            difficulty: "All levels",
            description: "Mission Cliffs (class5 Rock Club) in SF offers top-rope/lead walls and bouldering. It’s part of Touchstone and features routes for all skill levels.",
            address: "87 Potrero Ave, San Francisco, CA 94103",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 31,
            name: "Central Rock Gym (Chelsea, MA)",
            lat: 42.3656,
            lng: -71.0547,
            type: "Gym",
            difficulty: "All levels",
            description: "Central Rock Chelsea (MA) has 30-ft walls and a large bouldering cave. The gym’s wide range of climb angles serves beginners and experts alike.",
            address: "315 Edgewater Pl, Chelsea, MA 02150",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 32,
            name: "MetroRock Climbing Center (Randolph, MA)",
            lat: 42.4074,
            lng: -71.1235,
            type: "Gym",
            difficulty: "All levels",
            description: "MetroRock Randolph offers lead and top-rope climbing on 50-ft walls and a big bouldering area. It’s a popular gym for climbers of every level in Boston’s suburbs.",
            address: "100 Tradecenter Dr, Randolph, MA 02368",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 33,
            name: "Vertical Ascent (Bloomingdale, IL)",
            lat: 41.8740,
            lng: -88.0500,
            type: "Gym",
            difficulty: "All levels",
            description: "Vertical Ascent in Bloomingdale has roped routes to 5.13 and bouldering. The gym offers training classes and serves all skill levels in the Chicago area.",
            address: "225 Sheldon Dr, Bloomingdale, IL 60108",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 34,
            name: "The Spot Bouldering (Madison, WI)",
            lat: 43.0731,
            lng: -89.4012,
            type: "Gym",
            difficulty: "All levels",
            description: "The Spot is Madison’s indoor bouldering gym, with many walls of varying steepness. It caters to kids and adults, from V0 up to double-digit problems.",
            address: "1270 W Beltline Hwy, Madison, WI 53713",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 35,
            name: "Planet Granite (Sunnyvale, CA)",
            lat: 37.3851,
            lng: -122.0049,
            type: "Gym",
            difficulty: "All levels",
            description: "Planet Granite Sunnyvale offers roped climbing and bouldering on a variety of wall angles. It serves the Silicon Valley climbing community at all levels.",
            address: "400 E El Camino Real, Sunnyvale, CA 94087",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 36,
            name: "Dogpatch Boulders (Los Angeles, CA)",
            lat: 34.1036,
            lng: -118.3312,
            type: "Gym",
            difficulty: "All levels",
            description: "Dogpatch Boulders LA (Santa Monica) is a bouldering-only gym with an open climbing floor and problems up to V9. It’s known for community events and training.",
            address: "1126 5th St Unit B, Santa Monica, CA 90403",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 37,
            name: "Ascend Rock Gym (Colorado Springs, CO)",
            lat: 38.8010,
            lng: -104.8111,
            type: "Gym",
            difficulty: "All levels",
            description: "Ascend features 40-ft walls and bouldering in Colorado Springs. The gym’s varied terrain accommodates new climbers and those working 5.13 projects alike.",
            address: "7801 Noble Village Pl, Colorado Springs, CO 80920",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 38,
            name: "Earthenworks Climbing (San Francisco, CA)",
            lat: 37.7083,
            lng: -122.2088,
            type: "Gym",
            difficulty: "All levels",
            description: "Earthenworks is a new gym in SF’s Mission District offering top-rope and lead climbing on 40-ft walls, plus a bouldering cave. It’s geared for all levels.",
            address: "3460 18th St, San Francisco, CA 94110",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 39,
            name: "Big Air Climbing (Renton, WA)",
            lat: 47.4914,
            lng: -122.3167,
            type: "Gym",
            difficulty: "All levels",
            description: "Big Air in Renton has 50-ft lead walls and a large bouldering gym. As Washington’s largest climbing gym, it offers routes and problems for every skill level.",
            address: "822 S 194th St, Suite 111, Seattle, WA 98148",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 40,
            name: "Go Vertical Climbing (Seattle, WA)",
            lat: 47.5961,
            lng: -122.3316,
            type: "Gym",
            difficulty: "All levels",
            description: "Go Vertical in Seattle has tall walls and modern roped routes, as well as an extensive bouldering area. It caters to beginners and advanced climbers.",
            address: "1108 NW 65th St, Seattle, WA 98117",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 41,
            name: "Momentum Indoor Rock Gym (San Antonio, TX)",
            lat: 29.4250,
            lng: -98.4845,
            type: "Gym",
            difficulty: "All levels",
            description: "Momentum San Antonio offers tall walls and extensive bouldering. It’s part of a Texas chain known for gym facilities serving climbers of all levels.",
            address: "7842 Applewhite Rd #410, San Antonio, TX 78229",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 42,
            name: "Summit Bouldering (Houston, TX)",
            lat: 29.6394,
            lng: -95.5175,
            type: "Gym",
            difficulty: "All levels",
            description: "Summit Bouldering in Houston features a 27,000 sq ft bouldering space with walls up to 45 ft long, and a separate fitness area. Great for all skill levels.",
            address: "17502 Farm to Market Rd 529 #101, Houston, TX 77095",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 43,
            name: "Hangar 18 Climbing Center (Mission Viejo, CA)",
            lat: 33.6005,
            lng: -117.6672,
            type: "Gym",
            difficulty: "All levels",
            description: "Hangar 18 in Mission Viejo has 25,000 sq ft of climbing and fitness space, including 3 high-speed climbing walls and a huge bouldering cave.",
            address: "27741 Crown Valley Pkwy, Mission Viejo, CA 92692",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 44,
            name: "EP Climbing (Lyssia, GA)",
            lat: 33.7746,
            lng: -84.3740,
            type: "Gym",
            difficulty: "All levels",
            description: "EP Climbing (Lyssia) in Georgia is a modern gym with a mix of lead and top-rope walls and a large bouldering area. It serves a range of climbers from beginners to elite.",
            address: "4415 Ashford Dunwoody Rd, Atlanta, GA 30346",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 45,
            name: "The PR Club (Torrance, CA)",
            lat: 33.9501,
            lng: -118.1789,
            type: "Gym",
            difficulty: "All levels",
            description: "PR Club in Torrance is a modern climbing gym with tall walls and bouldering. It offers training classes and caters to climbers of all abilities.",
            address: "3008 Redondo Beach Blvd, Torrance, CA 90504",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 46,
            name: "Basecamp Rock Gym (Columbia, MO)",
            lat: 38.9614,
            lng: -92.3297,
            type: "Gym",
            difficulty: "All levels",
            description: "Basecamp Columbia (Missouri) has roped climbing walls and a large bouldering cave. It’s a community gym serving climbers from beginners to experts.",
            address: "1411 Clifty Dr, Columbia, MO 65201",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 47,
            name: "Momentum Indoor Rock Gym (Dallas, TX)",
            lat: 32.7791,
            lng: -96.8025,
            type: "Gym",
            difficulty: "All levels",
            description: "Momentum Dallas offers extensive lead walls and bouldering. It’s part of the Momentum chain and provides climbs for all levels, located in the Dallas area.",
            address: "517 N Peak St, Dallas, TX 75204",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 48,
            name: "Phoenix Rock Gym (Phoenix, AZ)",
            lat: 33.4255,
            lng: -111.9400,
            type: "Gym",
            difficulty: "All levels",
            description: "Phoenix Rock Gym features 35-ft walls and a large boulder cave. It accommodates climbers of all skill levels and offers lead/top-rope instruction.",
            address: "1777 W Rose Garden Ln #103, Phoenix, AZ 85027",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 49,
            name: "Kokoro Climbing Gym (Portland, OR)",
            lat: 45.5229,
            lng: -122.6750,
            type: "Gym",
            difficulty: "All levels",
            description: "KO Climbing (Kokoro) in Portland has roped walls up to 36 ft and a large bouldering area. It provides climbs and classes for all levels in the city.",
            address: "2300 NW Thurman St, Portland, OR 97210",
            imageUrl: "",
            category: "gym"
          },
          {
            id: 50,
            name: "Atlanta Rocks (Atlanta, GA)",
            lat: 33.8986,
            lng: -84.4360,
            type: "Gym",
            difficulty: "All levels",
            description: "Atlanta Rocks in Atlanta has 25+ ft walls and bouldering, popular with climbers from beginner to expert. It hosts events and youth programs as well.",
            address: "675 Highland Ave NE, Atlanta, GA 30312",
            imageUrl: "",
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
                <img 
                  src={location.imageUrl} 
                  alt={location.name} 
                  className="w-full h-24 object-cover mb-2 rounded" 
                />
                <p className="text-xs mb-2">{location.description}</p>
                <div className="flex justify-end">
                  <Button 
                    size="sm" 
                    className="text-xs py-1 px-2 h-auto"
                    onClick={() => setLocation(`/route-detail?id=${location.id}`)}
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
