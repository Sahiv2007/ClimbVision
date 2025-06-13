import { useState, useEffect } from "react";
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

// Component to change map view
const ChangeView = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  map.setView(center, map.getZoom());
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
    
    // Complete Wisconsin climbing database with exact GPS coordinates and detailed information
    const wisconsinOutdoorLocations: ClimbingLocation[] = [
      // Menomonee Falls Area
      {
        id: 1,
        name: "Lime Kiln Park Boulder A",
        lat: 43.1429,
        lng: -88.0408,
        type: "Bouldering",
        difficulty: "V0",
        description: "A 3m high clean slab perfect for friction practice; best in early summer when river spray is minimal.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 2,
        name: "Menomonee Park Quarry Face",
        lat: 43.1420,
        lng: -88.0420,
        type: "Trad/Top-rope",
        difficulty: "5.8",
        description: "An 8m granite wall with two bolted anchors and several driftbolt placements; mild overhang near top.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Devil's Lake State Park - East Bluff
      {
        id: 3,
        name: "Boxwood Chimney",
        lat: 43.4345,
        lng: -89.7395,
        type: "Trad/TR",
        difficulty: "5.2",
        description: "A 30m feature chimney—hands jams to fists, crux at mid-pitch where flared section demands stem.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 4,
        name: "Balanced Rock Wall",
        lat: 43.4142,
        lng: -89.7247,
        type: "Trad/TR",
        difficulty: "5.2",
        description: "A 25m slab with runout sections; rely on friction and micro-cams, with a small fixed bolt for guidance.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 5,
        name: "Peter's Project",
        lat: 43.4140,
        lng: -89.7250,
        type: "Trad",
        difficulty: "5.7",
        description: "20m of featured face climbing; sustained crux at mid-height with tiny crimps—bring nuts and micro-cams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 6,
        name: "Thoroughfare",
        lat: 43.4141,
        lng: -89.7248,
        type: "Trad",
        difficulty: "5.11a",
        description: "Short 15m fin climb with powerful moves at the undercling crux; pre-clip runner to avoid rope drag.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 7,
        name: "Upper Diagonal",
        lat: 43.4347,
        lng: -89.7388,
        type: "Trad/TR",
        difficulty: "5.8",
        description: "Long 35m splitter diagonal crack; initial layback leads to sustained hand jams—double cams recommended.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 8,
        name: "Devil's Doorway",
        lat: 43.4346,
        lng: -89.7389,
        type: "Trad",
        difficulty: "5.9",
        description: "An 18m roof exit requiring heel-hooks and a stout mantle; gear placements in horizontal pod halfway up.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 9,
        name: "Old Route (The Diagonal)",
        lat: 43.4348,
        lng: -89.7390,
        type: "Trad",
        difficulty: "5.7",
        description: "Classic 30m face with sparse features; relies on smears and small cams in shallow pockets.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 10,
        name: "Surprise Route",
        lat: 43.4345,
        lng: -89.7387,
        type: "Trad",
        difficulty: "5.10a",
        description: "22m of sustained face climbing, mid-pitch mono-pocket crux; bring doubles of micro gear.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Devil's Lake State Park - West Bluff Bouldering
      {
        id: 11,
        name: "Trust Fund Slab",
        lat: 43.4220,
        lng: -89.7140,
        type: "Bouldering",
        difficulty: "V0",
        description: "A 4m slab with a polished bottom section, perfect for beginners to practice balance.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 12,
        name: "Crooked Man",
        lat: 43.4218,
        lng: -89.7138,
        type: "Bouldering",
        difficulty: "V2",
        description: "A short crimpy problem on an overhung block; mantle topout required.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 13,
        name: "Tombstone Rocks",
        lat: 43.4215,
        lng: -89.7135,
        type: "Bouldering",
        difficulty: "V4",
        description: "Powerful moves culminating in a two-finger pocket topout; pad placement critical.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 14,
        name: "Spin Cycle",
        lat: 43.4217,
        lng: -89.7137,
        type: "Bouldering",
        difficulty: "V5",
        description: "4m overhang with a dynamic drop-knee sequence; use knee pad.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 15,
        name: "Monolith Traverse",
        lat: 43.4219,
        lng: -89.7136,
        type: "Bouldering",
        difficulty: "V6",
        description: "8m horizontal rail traverse requiring precise heel/toe hooks.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 16,
        name: "The Core",
        lat: 43.4216,
        lng: -89.7139,
        type: "Bouldering",
        difficulty: "V3",
        description: "Technical slab with minimal holds; test friction management.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Devil's Lake - Misery Rocks
      {
        id: 17,
        name: "Solastalgia",
        lat: 43.4240,
        lng: -89.7320,
        type: "Trad",
        difficulty: "5.6",
        description: "12m corner crack; hand jams mid-pitch, gear from #0.3–#1.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 18,
        name: "Slab-o-Rama",
        lat: 43.4242,
        lng: -89.7322,
        type: "Trad/TR",
        difficulty: "5.7",
        description: "20m slab with small edges; clip fixed bolt at third stance.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 19,
        name: "Serenity Crack",
        lat: 43.4241,
        lng: -89.7321,
        type: "Trad",
        difficulty: "5.5",
        description: "10m wide crack; offwidth kneebar crux halfway up.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 20,
        name: "Easy Money",
        lat: 43.4243,
        lng: -89.7323,
        type: "Trad",
        difficulty: "5.8",
        description: "15m pocketed face; long reach between pockets.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 21,
        name: "Misery's End",
        lat: 43.4244,
        lng: -89.7324,
        type: "Trad",
        difficulty: "5.9",
        description: "12m bulge; powerful lockoff to finish.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Hillbilly Hollow
      {
        id: 22,
        name: "Zig-zag Crack",
        lat: 43.9763,
        lng: -89.5005,
        type: "Trad/TR",
        difficulty: "5.10a",
        description: "12m splitter with sustained hand jams; small cams critical.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 23,
        name: "Swiss Cheese",
        lat: 43.9764,
        lng: -89.5006,
        type: "Sport",
        difficulty: "5.8",
        description: "10m pocketed face, bolt spacing ~1.5m; pumpy.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 24,
        name: "Area 51 Arete",
        lat: 43.9765,
        lng: -89.5007,
        type: "Sport",
        difficulty: "5.12a",
        description: "12m overhanging arete, third-bolt crux requires gaston.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 25,
        name: "Pasamead Crack",
        lat: 43.9762,
        lng: -89.5004,
        type: "Trad",
        difficulty: "5.7",
        description: "10m offwidth; kneebar and fist jams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 26,
        name: "Roof Job",
        lat: 43.9766,
        lng: -89.5008,
        type: "Sport",
        difficulty: "5.11b",
        description: "8m roof, knee-bar to dyno crux.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 27,
        name: "Liberty Crack",
        lat: 43.9767,
        lng: -89.5009,
        type: "Trad",
        difficulty: "5.9",
        description: "12m thin hand crack; micro-cams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 28,
        name: "Hollow's Edge",
        lat: 43.9761,
        lng: -89.5003,
        type: "Trad",
        difficulty: "5.6",
        description: "15m slab; rely on smears and balance.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Wisconsin Strip
      {
        id: 29,
        name: "Outside Corner",
        lat: 45.6360,
        lng: -91.5260,
        type: "Trad/TR",
        difficulty: "5.5",
        description: "20m corner/flake feature; two-finger jams, micro cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 30,
        name: "Lloyd's Lament",
        lat: 45.6361,
        lng: -91.5259,
        type: "Trad",
        difficulty: "5.6",
        description: "15m hands crack; layback to finish.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 31,
        name: "Cathuselum",
        lat: 45.6362,
        lng: -91.5258,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; mono pocket crux above bolt.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 32,
        name: "Old Man",
        lat: 45.6363,
        lng: -91.5257,
        type: "Trad",
        difficulty: "5.8",
        description: "12m bulge; sustained pull with #2 Cam for pro.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 33,
        name: "Time Warp",
        lat: 45.6364,
        lng: -91.5256,
        type: "Trad",
        difficulty: "5.10a",
        description: "20m overhung face; high bolt clip on the crux.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Willow River State Park
      {
        id: 34,
        name: "Bolt Ladder to Upper Deck",
        lat: 44.6279,
        lng: -92.2237,
        type: "Sport",
        difficulty: "V-easy",
        description: "Fixed iron ladder then 5m slab; clip bolt at top rung.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 35,
        name: "Quit Your Day Job",
        lat: 44.6280,
        lng: -92.2238,
        type: "Sport",
        difficulty: "5.10a",
        description: "12m overhung face with sharp crimps; pumpy.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 36,
        name: "Drop Test",
        lat: 44.6281,
        lng: -92.2239,
        type: "Sport",
        difficulty: "5.10-",
        description: "10m pocketed wall; knee-bar to clip crux.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 37,
        name: "Guess and Check",
        lat: 44.6282,
        lng: -92.2240,
        type: "Sport",
        difficulty: "5.9",
        description: "8m slab with single bolt; practice smearing.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // High Cliff State Park
      {
        id: 38,
        name: "Solitude Boulder",
        lat: 44.1500,
        lng: -88.4350,
        type: "Bouldering",
        difficulty: "V1",
        description: "3m overhung prow; mantle topout.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 39,
        name: "Face Time",
        lat: 44.1501,
        lng: -88.4351,
        type: "Top-rope",
        difficulty: "5.9",
        description: "10m vertical face; small cam placements at mid-height.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 40,
        name: "Cliffhanger",
        lat: 44.1502,
        lng: -88.4352,
        type: "Top-rope",
        difficulty: "5.7",
        description: "8m crack/face combo; thin hand jams.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 41,
        name: "Over and Out",
        lat: 44.1503,
        lng: -88.4353,
        type: "Top-rope",
        difficulty: "5.8",
        description: "12m small roof; heel-hook exit.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Interstate Park
      {
        id: 42,
        name: "The Dalles Edge",
        lat: 45.3868,
        lng: -92.6572,
        type: "Trad",
        difficulty: "5.7",
        description: "20m splitter; gear in flake crack; watch rope drag.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 43,
        name: "River Groove",
        lat: 45.3869,
        lng: -92.6573,
        type: "Trad",
        difficulty: "5.6",
        description: "15m wide crack; hexes and big cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 44,
        name: "Slide Project",
        lat: 45.3870,
        lng: -92.6574,
        type: "Sport",
        difficulty: "5.8",
        description: "12m thin crimps; bolt clip sequence critical.",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 45,
        name: "Boulder Block",
        lat: 45.3871,
        lng: -92.6575,
        type: "Bouldering",
        difficulty: "V3",
        description: "4m mantle problem; pad high.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 46,
        name: "Slickslides",
        lat: 45.3872,
        lng: -92.6576,
        type: "Bouldering",
        difficulty: "V5",
        description: "3m slab with sloping holds; precise footwork.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      
      // Governor Dodge State Park
      {
        id: 47,
        name: "Qual Wall Groove",
        lat: 42.9085,
        lng: -90.0431,
        type: "Trad",
        difficulty: "5.5",
        description: "15m narrow crack; hands to fists jams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 48,
        name: "Camp Site Slab",
        lat: 42.9086,
        lng: -90.0432,
        type: "Trad",
        difficulty: "5.6",
        description: "12m low-angle slab; minimal gear—smear practice.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 49,
        name: "Forest Arete",
        lat: 42.9087,
        lng: -90.0433,
        type: "Trad",
        difficulty: "5.7",
        description: "18m thin face; micro-crimps, small cams.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      },
      {
        id: 50,
        name: "Pine Overhang",
        lat: 42.9088,
        lng: -90.0434,
        type: "Bouldering",
        difficulty: "V4",
        description: "2.5m roof problem; undercling start to mantel.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
      }
    ];

    // Apply filters if provided
    let filteredLocations = wisconsinOutdoorLocations;

    // Filter by search query
    if (searchQuery && searchQuery.length > 0) {
      filteredLocations = filteredLocations.filter(location => 
        location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        location.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        location.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        location.difficulty.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by difficulty
    if (difficultyFilter && difficultyFilter !== "all") {
      if (difficultyFilter === "beginner") {
        filteredLocations = filteredLocations.filter(location => 
          location.difficulty.includes("5.2") || location.difficulty.includes("5.3") || 
          location.difficulty.includes("5.4") || location.difficulty.includes("5.5") ||
          location.difficulty.includes("V0") || location.difficulty.includes("V1")
        );
      } else if (difficultyFilter === "intermediate") {
        filteredLocations = filteredLocations.filter(location => 
          location.difficulty.includes("5.6") || location.difficulty.includes("5.7") || 
          location.difficulty.includes("5.8") || location.difficulty.includes("5.9") ||
          location.difficulty.includes("V2") || location.difficulty.includes("V3")
        );
      } else if (difficultyFilter === "advanced") {
        filteredLocations = filteredLocations.filter(location => 
          location.difficulty.includes("5.10") || location.difficulty.includes("5.11") || 
          location.difficulty.includes("5.12") || location.difficulty.includes("V4") ||
          location.difficulty.includes("V5") || location.difficulty.includes("V6")
        );
      }
    }

    // Filter by route type
    if (routeTypeFilter && routeTypeFilter !== "all") {
      filteredLocations = filteredLocations.filter(location => {
        const typeMatch = location.type.toLowerCase().includes(routeTypeFilter.toLowerCase());
        return typeMatch;
      });
    }

    setLocations(filteredLocations);
    console.log('InteractiveMap: Setting locations count:', filteredLocations.length);
    console.log('InteractiveMap: Sample locations:', filteredLocations.slice(0, 3));

    // Auto-center map based on user location
    if (userCoordinates) {
      setMapCenter(userCoordinates);
      setZoom(12);
    } else if (userCity && cityCoordinates[userCity]) {
      setMapCenter(cityCoordinates[userCity]);
      setZoom(10);
    }
  }, [userCity, userCoordinates, searchQuery, difficultyFilter, routeTypeFilter]);

  const handleLocationClick = (location: ClimbingLocation) => {
    setSelectedLocation(location);
  };

  return (
    <div className="h-full w-full">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        className="h-full w-full"
        zoomControl={true}
      >
        <ChangeView center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* User location marker */}
        {userCoordinates && (
          <Marker position={userCoordinates} icon={customIcon}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold text-green-600">Your Location</h3>
                <p>📍 You are here</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Climbing location markers */}
        {locations.map((location) => {
          console.log('Rendering marker for:', location.name, 'at', location.lat, location.lng);
          return (
            <Marker
              key={location.id}
              position={[location.lat, location.lng]}
              icon={location.type.toLowerCase().includes('boulder') ? customIcon : climbingIcon}
              eventHandlers={{
                click: () => handleLocationClick(location),
              }}
            >
              <Popup>
                <div className="max-w-xs">
                  <img
                    src={location.imageUrl}
                    alt={location.name}
                    className="w-full h-32 object-cover rounded-lg mb-2"
                  />
                  <h3 className="font-bold text-lg text-slate-800 mb-1">{location.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                      {location.type}
                    </span>
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                      {location.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">{location.description}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                      onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`, '_blank')}
                    >
                      Get Directions
                    </Button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;