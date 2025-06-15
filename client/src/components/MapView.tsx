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
      {
        id: 7,
        name: "Lime Kiln Park Boulder A",
        lat: 43.1429,
        lng: -88.0408,
        type: "Bouldering",
        difficulty: "V0",
        description: "3m high clean slab perfect for friction practice; best in early summer when river spray is minimal.",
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
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 21,
        name: "Misery's End",
        lat: 43.4244,
        lng: -89.7324,
        type: "Trad",
        difficulty: "5.9",
        description: "12m bulge; powerful lockoff to finish.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 22,
        name: "Zig-zag Crack",
        lat: 43.9763,
        lng: -89.5005,
        type: "Trad/TR",
        difficulty: "5.10a",
        description: "12m splitter with sustained hand jams; small cams critical.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 23,
        name: "Swiss Cheese",
        lat: 43.9764,
        lng: -89.5006,
        type: "Sport",
        difficulty: "5.8",
        description: "10m pocketed face, bolt spacing ~1.5m; pumpy.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 24,
        name: "Area 51 Arete",
        lat: 43.9765,
        lng: -89.5007,
        type: "Sport",
        difficulty: "5.12a",
        description: "12m overhanging arete, third-bolt crux requires gaston.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 25,
        name: "Pasamead Crack",
        lat: 43.9762,
        lng: -89.5004,
        type: "Trad",
        difficulty: "5.7",
        description: "10m offwidth; kneebar and fist jams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 26,
        name: "Roof Job",
        lat: 43.9766,
        lng: -89.5008,
        type: "Sport",
        difficulty: "5.11b",
        description: "8m roof, knee-bar to dyno crux.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 27,
        name: "Liberty Crack",
        lat: 43.9767,
        lng: -89.5009,
        type: "Trad",
        difficulty: "5.9",
        description: "12m thin hand crack; micro-cams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 28,
        name: "Hollow's Edge",
        lat: 43.9761,
        lng: -89.5003,
        type: "Trad",
        difficulty: "5.6",
        description: "15m slab; rely on smears and balance.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 29,
        name: "Outside Corner",
        lat: 45.6360,
        lng: -91.5260,
        type: "Trad/TR",
        difficulty: "5.5",
        description: "20m corner/flake feature; two-finger jams, micro cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 30,
        name: "Lloyd's Lament",
        lat: 45.6361,
        lng: -91.5259,
        type: "Trad",
        difficulty: "5.6",
        description: "15m hands crack; layback to finish.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 31,
        name: "Cathuselum",
        lat: 45.6362,
        lng: -91.5258,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; mono pocket crux above bolt.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 32,
        name: "Old Man",
        lat: 45.6363,
        lng: -91.5257,
        type: "Trad",
        difficulty: "5.8",
        description: "12m bulge; sustained pull with #2 Cam for pro.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 33,
        name: "Time Warp",
        lat: 45.6364,
        lng: -91.5256,
        type: "Trad",
        difficulty: "5.10a",
        description: "20m overhung face; high bolt clip on the crux.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 34,
        name: "Bolt Ladder to Upper Deck",
        lat: 44.6279,
        lng: -92.2237,
        type: "Sport",
        difficulty: "V-easy",
        description: "Fixed iron ladder then 5m slab; clip bolt at top rung.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 35,
        name: "Quit Your Day Job",
        lat: 44.6280,
        lng: -92.2238,
        type: "Sport",
        difficulty: "5.10a",
        description: "12m overhung face with sharp crimps; pumpy.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 36,
        name: "Drop Test",
        lat: 44.6281,
        lng: -92.2239,
        type: "Sport",
        difficulty: "5.10-",
        description: "10m pocketed wall; knee-bar to clip crux.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 37,
        name: "Guess and Check",
        lat: 44.6282,
        lng: -92.2240,
        type: "Sport",
        difficulty: "5.9",
        description: "8m slab with single bolt; practice smearing.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 38,
        name: "Solitude Boulder",
        lat: 44.1500,
        lng: -88.4350,
        type: "Bouldering",
        difficulty: "V1",
        description: "3m overhung prow; mantle topout.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 39,
        name: "Face Time",
        lat: 44.1501,
        lng: -88.4351,
        type: "Top-rope",
        difficulty: "5.9",
        description: "10m vertical face; small cam placements at mid-height.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 40,
        name: "Cliffhanger",
        lat: 44.1502,
        lng: -88.4352,
        type: "Top-rope",
        difficulty: "5.7",
        description: "8m crack/face combo; thin hand jams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 41,
        name: "Over and Out",
        lat: 44.1503,
        lng: -88.4353,
        type: "Top-rope",
        difficulty: "5.8",
        description: "12m small roof; heel-hook exit.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 42,
        name: "The Dalles Edge",
        lat: 45.3868,
        lng: -92.6572,
        type: "Trad",
        difficulty: "5.7",
        description: "20m splitter; gear in flake crack; watch rope drag.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 43,
        name: "River Groove",
        lat: 45.3869,
        lng: -92.6573,
        type: "Trad",
        difficulty: "5.6",
        description: "15m wide crack; hexes and big cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 44,
        name: "Slide Project",
        lat: 45.3870,
        lng: -92.6574,
        type: "Sport",
        difficulty: "5.8",
        description: "12m thin crimps; bolt clip sequence critical.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 45,
        name: "Boulder Block",
        lat: 45.3871,
        lng: -92.6575,
        type: "Bouldering",
        difficulty: "V3",
        description: "4m mantle problem; pad high.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 46,
        name: "Slickslides",
        lat: 45.3872,
        lng: -92.6576,
        type: "Bouldering",
        difficulty: "V5",
        description: "3m slab with sloping holds; precise footwork.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 47,
        name: "Qual Wall Groove",
        lat: 42.9085,
        lng: -90.0431,
        type: "Trad",
        difficulty: "5.5",
        description: "15m narrow crack; hands to fists jams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 48,
        name: "Camp Site Slab",
        lat: 42.9086,
        lng: -90.0432,
        type: "Trad",
        difficulty: "5.6",
        description: "12m low-angle slab; minimal gear—smear practice.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 49,
        name: "Forest Arete",
        lat: 42.9087,
        lng: -90.0433,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; micro-crimps, small cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 50,
        name: "Pine Overhang",
        lat: 42.9088,
        lng: -90.0434,
        type: "Bouldering",
        difficulty: "V4",
        description: "2.5m roof problem; undercling start to mantel.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },

      // Wisconsin Climbing Gyms - Comprehensive List
      {
        id: 51,
        name: "Vertical Endeavors - Madison",
        lat: 43.0847,
        lng: -89.4012,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "1702 McKee Rd - Full-service climbing gym with bouldering, top-rope, and lead climbing.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 52,
        name: "Adventure Rock - Milwaukee",
        lat: 43.0455,
        lng: -87.9073,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "1910 N Humboldt Blvd - Large climbing facility with 40-foot walls and extensive bouldering.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 53,
        name: "Boulder & Brews - Green Bay",
        lat: 44.5188,
        lng: -88.0133,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "964 Adams St - Unique climbing gym with craft brewery and social climbing environment.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 54,
        name: "Climb Zone - Appleton",
        lat: 44.2697,
        lng: -88.3854,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "2768 E Evergreen Dr - Family-friendly climbing gym with auto-belays and birthday parties.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 55,
        name: "Red Point Climbing - Eau Claire",
        lat: 44.8278,
        lng: -91.4985,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "2101 Valley View Rd - Modern climbing facility with varied terrain and training programs.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 56,
        name: "The Depot Climbing - La Crosse",
        lat: 43.8099,
        lng: -91.2396,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "822 King St - Converted train depot with unique climbing walls and community events.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 57,
        name: "Momentum Climbing - Oshkosh",
        lat: 44.0343,
        lng: -88.5426,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "1750 Algoma Blvd - State-of-the-art facility with speed climbing and extensive bouldering.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 58,
        name: "Vertical Limit - Kenosha",
        lat: 42.5524,
        lng: -87.8212,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "6051 75th St - Full-service climbing gym with varied routes and professional instruction.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 59,
        name: "Adventure Rock - Brookfield",
        lat: 43.0369,
        lng: -88.1073,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "18700 W Bluemound Rd - Second Adventure Rock location with top-rope and bouldering.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 60,
        name: "Boulders Climbing Gym - Downtown Madison",
        lat: 43.1253,
        lng: -89.3612,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "2221 N Sherman Ave - Downtown Madison location with focus on bouldering.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 61,
        name: "Boulders Climbing Gym - East Madison",
        lat: 43.0897,
        lng: -89.3012,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "5822 Femrite Dr - East Madison location with comprehensive climbing facilities.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 62,
        name: "Summit Strength & Fitness - Madison",
        lat: 43.0731,
        lng: -89.4512,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "2940 W Beltline Hwy - Fitness center with dedicated climbing walls and training area.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 63,
        name: "The Sett Recreation - UW‑Madison",
        lat: 43.0712,
        lng: -89.4012,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "400 W Washington Ave - University of Wisconsin-Madison recreational climbing facility.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 64,
        name: "UW‑Eau Claire Climbing Gym",
        lat: 44.8113,
        lng: -91.4985,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "51 Garfield Ave - University of Wisconsin-Eau Claire climbing facility.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 65,
        name: "Kress Events Center - UW‑Green Bay",
        lat: 44.5133,
        lng: -87.9933,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "2420 Nicolet Dr - University of Wisconsin-Green Bay climbing wall facility.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 66,
        name: "Carthage College Climbing Gym - Kenosha",
        lat: 42.6347,
        lng: -87.8212,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "2001 Alford Park Dr - Carthage College recreational climbing facility.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 67,
        name: "CLIMB @ the Loop - Burlington",
        lat: 42.6750,
        lng: -88.2726,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "300 N Pine St - Climbing facility in Burlington with beginner-friendly routes.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 68,
        name: "Mt. Xtreme @ Xtreme Air - Appleton",
        lat: 44.2697,
        lng: -88.3754,
        type: "Indoor Climbing Gym",
        difficulty: "All Levels",
        description: "3010 E Evergreen Dr - Adventure park with climbing walls and extreme sports activities.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 69,
        name: "UW‑Oshkosh Climbing Gym",
        lat: 44.0247,
        lng: -88.5426,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "800 Algoma Blvd - University of Wisconsin-Oshkosh climbing facility.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      },
      {
        id: 70,
        name: "UW‑River Falls Falcon Center",
        lat: 44.8613,
        lng: -92.6240,
        type: "University Climbing Gym",
        difficulty: "All Levels",
        description: "410 S 3rd St - University of Wisconsin-River Falls recreational climbing wall.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "gym"
      }
    ];

    // Apply filters to locations
    const filteredLocations = wisconsinLocations.filter(location => {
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

    setLocations(filteredLocations);
  }, [userCity, userCoordinates, mapCenter, difficultyFilter, routeTypeFilter]);

  // Update map center when user coordinates change
  useEffect(() => {
    if (userCoordinates) {
      setMapCenter(userCoordinates);
    }
  }, [userCoordinates]);

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border">
      <MapContainer center={userCoordinates || mapCenter} zoom={userCoordinates ? 12 : 8} className="w-full h-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ChangeMapView center={userCoordinates || mapCenter} />
        
        {/* User location marker */}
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
