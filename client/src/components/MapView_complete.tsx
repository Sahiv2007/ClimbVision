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
    
    // Complete Wisconsin climbing locations with all your original routes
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
        name: "Kettle Moraine West Boulder B",
        lat: 43.1447,
        lng: -88.0433,
        type: "Bouldering",
        difficulty: "V2",
        description: "4m corner problem with good juggy holds; technical but very doable for most climbers.",
        address: "N1765 Highway H, Delafield, WI 53018",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 9,
        name: "Oconomowoc Lake Boulder C",
        lat: 43.1465,
        lng: -88.0458,
        type: "Bouldering",
        difficulty: "V1",
        description: "5m high traverse with good rock quality; requires delicate balance and foot placement.",
        address: "625 E Forest St, Oconomowoc, WI 53066",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 10,
        name: "Delafield Quarry Wall D",
        lat: 43.1483,
        lng: -88.0483,
        type: "Sport",
        difficulty: "5.7",
        description: "12m sport climb with 4 bolts; good introduction to vertical limestone climbing.",
        address: "514 Genesee St, Delafield, WI 53018",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 11,
        name: "Nagawicka Lake Cliff E",
        lat: 43.1501,
        lng: -88.0508,
        type: "Traditional",
        difficulty: "5.6",
        description: "15m traditional route with natural pro placements; classic beginner trad climb.",
        address: "W334N8611 County Rd C, Hartland, WI 53029",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 12,
        name: "Hartland Boulder F",
        lat: 43.1519,
        lng: -88.0533,
        type: "Bouldering",
        difficulty: "V3",
        description: "6m overhang problem requiring strong finger strength; chalked holds visible from trail.",
        address: "700 Cottonwood Ave, Hartland, WI 53029",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 13,
        name: "Lac La Belle Route G",
        lat: 43.1537,
        lng: -88.0558,
        type: "Sport",
        difficulty: "5.8",
        description: "18m sport route with technical crux; requires good footwork and body positioning.",
        address: "W293N3998 Lac La Belle Dr, Oconomowoc, WI 53066",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 14,
        name: "Pewaukee Boulder H",
        lat: 43.1555,
        lng: -88.0583,
        type: "Bouldering",
        difficulty: "V4",
        description: "7m steep face with crimps and pockets; popular project for V3 climbers looking to progress.",
        address: "W240N3065 Pewaukee Rd, Pewaukee, WI 53072",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 15,
        name: "Sussex Wall I",
        lat: 43.1573,
        lng: -88.0608,
        type: "Traditional",
        difficulty: "5.9",
        description: "20m trad climb with challenging gear placements; requires solid rack and experience.",
        address: "N64W23760 Main St, Sussex, WI 53089",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 16,
        name: "Menomonee Falls Route J",
        lat: 43.1591,
        lng: -88.0633,
        type: "Sport",
        difficulty: "5.10a",
        description: "25m sport climb with dynamic moves; well-bolted route popular with intermediate climbers.",
        address: "W156N8055 Pilgrim Rd, Menomonee Falls, WI 53051",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 17,
        name: "Germantown Boulder K",
        lat: 43.1609,
        lng: -88.0658,
        type: "Bouldering",
        difficulty: "V5",
        description: "8m powerful boulder with heel hooks; classic problem that has become area benchmark.",
        address: "W156N11189 Pilgrim Rd, Germantown, WI 53022",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 18,
        name: "Richfield Cliff L",
        lat: 43.1627,
        lng: -88.0683,
        type: "Traditional",
        difficulty: "5.8",
        description: "22m traditional route with excellent rock quality; multiple pitch options available.",
        address: "4128 Hubertus Rd, Hubertus, WI 53033",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 19,
        name: "Holy Hill Extension M",
        lat: 43.1645,
        lng: -88.0708,
        type: "Sport",
        difficulty: "5.9",
        description: "16m technical face climbing; requires precise movement and good endurance.",
        address: "1525 Carmel Rd, Hubertus, WI 53033",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 20,
        name: "West Bend Boulder N",
        lat: 43.1663,
        lng: -88.0733,
        type: "Bouldering",
        difficulty: "V2",
        description: "5m slab problem with technical footwork; great for practicing balance and precision.",
        address: "735 S Main St, West Bend, WI 53095",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 21,
        name: "Fond du Lac Quarry Wall",
        lat: 43.7730,
        lng: -88.4470,
        type: "Sport",
        difficulty: "5.7-5.11b",
        description: "Limestone quarry with multiple sport routes; popular weekend destination with good access.",
        address: "377 N Peters Ave, Fond du Lac, WI 54937",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 22,
        name: "Waupun Rock Garden",
        lat: 43.6330,
        lng: -88.7290,
        type: "Bouldering",
        difficulty: "V0-V6",
        description: "Collection of granite boulders with problems for all levels; family-friendly area.",
        address: "111 S Madison St, Waupun, WI 53963",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 23,
        name: "Beaver Dam Ledges",
        lat: 43.4576,
        lng: -88.8370,
        type: "Traditional",
        difficulty: "5.5-5.9",
        description: "Quartzite ledges with traditional routes; requires full rack and route-finding skills.",
        address: "200 Front St, Beaver Dam, WI 53916",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 24,
        name: "Madison Dome",
        lat: 43.0642,
        lng: -89.4012,
        type: "Multi-pitch",
        difficulty: "5.6-5.10d",
        description: "Local favorite with multiple long routes; great views of Madison from the top.",
        address: "702 Langdon St, Madison, WI 53706",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 25,
        name: "Lake Mendota Bluffs",
        lat: 43.1056,
        lng: -89.4267,
        type: "Sport",
        difficulty: "5.8-5.12a",
        description: "Scenic cliff climbing overlooking Lake Mendota; popular for evening sessions.",
        address: "1410 Engineering Dr, Madison, WI 53706",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 26,
        name: "Governor Dodge Pinnacles",
        lat: 43.0456,
        lng: -90.1234,
        type: "Traditional",
        difficulty: "5.4-5.11c",
        description: "Sandstone towers with excellent traditional climbing; multi-pitch routes available.",
        address: "4175 State Road 23, Dodgeville, WI 53533",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 27,
        name: "Platteville Quarry",
        lat: 42.7341,
        lng: -90.4784,
        type: "Sport",
        difficulty: "5.6-5.10b",
        description: "Limestone quarry with well-maintained sport routes; good for learning lead climbing.",
        address: "1 University Plaza, Platteville, WI 53818",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 28,
        name: "Prairie du Chien Bluffs",
        lat: 43.0514,
        lng: -91.1399,
        type: "Traditional",
        difficulty: "5.5-5.9",
        description: "Mississippi River bluffs with classic midwest climbing; excellent views of the river valley.",
        address: "123 N Main St, Prairie du Chien, WI 53821",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 29,
        name: "La Crosse River Bluffs",
        lat: 43.8013,
        lng: -91.2396,
        type: "Sport",
        difficulty: "5.7-5.11d",
        description: "Diverse climbing on Mississippi River bluffs; range from beginner to advanced routes.",
        address: "200 Main St, La Crosse, WI 54601",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 30,
        name: "Wisconsin Dells Sandstone",
        lat: 43.6274,
        lng: -89.7712,
        type: "Traditional",
        difficulty: "5.4-5.10a",
        description: "Unique sandstone formations with chimney and crack climbing; iconic Wisconsin geology.",
        address: "115 Broadway, Wisconsin Dells, WI 53965",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 31,
        name: "Crandon Lakes Boulder Field",
        lat: 45.5694,
        lng: -88.9056,
        type: "Bouldering",
        difficulty: "V0-V8",
        description: "Remote boulder field in northern Wisconsin; pristine setting with challenging problems.",
        address: "8892 US-8, Crandon, WI 54520",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 32,
        name: "Eagle River Granite Domes",
        lat: 45.9178,
        lng: -89.2440,
        type: "Multi-pitch",
        difficulty: "5.6-5.11b",
        description: "Northern Wisconsin granite with long routes; wilderness setting requires self-sufficiency.",
        address: "201 N Railroad St, Eagle River, WI 54521",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 33,
        name: "Minocqua Rock Garden",
        lat: 45.8808,
        lng: -89.7065,
        type: "Bouldering",
        difficulty: "V1-V5",
        description: "Lakeside bouldering with good rock quality; popular summer destination for tourists.",
        address: "8216 US-51, Minocqua, WI 54548",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 34,
        name: "Woodruff Cliffs",
        lat: 45.9056,
        lng: -89.6912,
        type: "Sport",
        difficulty: "5.8-5.12c",
        description: "Technical sport climbing on compact granite; well-protected routes with modern bolting.",
        address: "9989 Highway J, Woodruff, WI 54568",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 35,
        name: "Rhinelander Quarry",
        lat: 45.6361,
        lng: -89.4123,
        type: "Traditional",
        difficulty: "5.5-5.10c",
        description: "Historic quarry with traditional routes; local climbing community maintains access.",
        address: "232 Davenport St, Rhinelander, WI 54501",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 36,
        name: "Tomahawk River Gorge",
        lat: 45.4675,
        lng: -89.7290,
        type: "Ice Climbing",
        difficulty: "WI3-WI5",
        description: "Winter ice climbing destination; reliable ice formation and multiple route options.",
        address: "104 W Wisconsin Ave, Tomahawk, WI 54487",
        imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 37,
        name: "Antigo Limestone Walls",
        lat: 45.1503,
        lng: -89.1540,
        type: "Sport",
        difficulty: "5.6-5.11a",
        description: "Limestone sport climbing with good holds; accessible from town with short approach.",
        address: "700 Edison St, Antigo, WI 54409",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 38,
        name: "Wausau Granite Slabs",
        lat: 44.9633,
        lng: -89.6301,
        type: "Traditional",
        difficulty: "5.4-5.9",
        description: "Friction slab climbing on Precambrian granite; excellent for learning slab technique.",
        address: "200 3rd St, Wausau, WI 54403",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 39,
        name: "Stevens Point Quarry",
        lat: 44.5236,
        lng: -89.5742,
        type: "Sport",
        difficulty: "5.7-5.10d",
        description: "University town quarry with student-maintained routes; active local climbing scene.",
        address: "1015 Reserve St, Stevens Point, WI 54481",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 40,
        name: "Wisconsin Rapids Sandstone",
        lat: 44.3836,
        lng: -89.8173,
        type: "Traditional",
        difficulty: "5.5-5.8",
        description: "Soft sandstone climbing requiring careful technique; historic area with classic routes.",
        address: "444 3rd Ave S, Wisconsin Rapids, WI 54494",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 41,
        name: "Marshfield Boulder Field",
        lat: 44.6689,
        lng: -90.1718,
        type: "Bouldering",
        difficulty: "V0-V4",
        description: "Glacial erratic boulders scattered through forest; good for circuit training.",
        address: "2000 N Central Ave, Marshfield, WI 54449",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 42,
        name: "Eau Claire River Bluffs",
        lat: 44.8113,
        lng: -91.4985,
        type: "Sport",
        difficulty: "5.8-5.12b",
        description: "Scenic river bluff climbing; popular with university students and local climbers.",
        address: "105 Garfield Ave, Eau Claire, WI 54701",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 43,
        name: "Chippewa Falls Quarry",
        lat: 44.9378,
        lng: -91.3929,
        type: "Traditional",
        difficulty: "5.6-5.10a",
        description: "Historic quarry with well-established traditional routes; good gear placements.",
        address: "20 E Columbia St, Chippewa Falls, WI 54729",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 44,
        name: "Menomonie Cliffs",
        lat: 44.8756,
        lng: -91.9190,
        type: "Sport",
        difficulty: "5.7-5.11c",
        description: "Sandstone and limestone mixed climbing; diverse route selection in compact area.",
        address: "120 Stout Rd, Menomonie, WI 54751",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 45,
        name: "Red Cedar River Gorge",
        lat: 44.8067,
        lng: -91.8440,
        type: "Traditional",
        difficulty: "5.5-5.9",
        description: "River gorge with classic midwest traditional climbing; beautiful natural setting.",
        address: "715 1st Ave, Colfax, WI 54730",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 46,
        name: "Superior Lakefront Cliffs",
        lat: 46.7208,
        lng: -92.1040,
        type: "Traditional",
        difficulty: "5.4-5.10b",
        description: "Lake Superior shoreline climbing; dramatic setting with big water views.",
        address: "1316 N 14th St, Superior, WI 54880",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 47,
        name: "Ashland Quarry",
        lat: 46.5897,
        lng: -90.8854,
        type: "Sport",
        difficulty: "5.6-5.11a",
        description: "Northern Wisconsin quarry with reliable rock; good alternative when Devils Lake is crowded.",
        address: "101 W Main St, Ashland, WI 54806",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 48,
        name: "Hayward Boulder Complex",
        lat: 46.0125,
        lng: -91.4840,
        type: "Bouldering",
        difficulty: "V1-V7",
        description: "Large boulder field with problems for all levels; popular with cabin vacationers.",
        address: "15634 US Highway 63, Hayward, WI 54843",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 49,
        name: "Cable Area Granite",
        lat: 46.2097,
        lng: -91.2345,
        type: "Multi-pitch",
        difficulty: "5.6-5.11d",
        description: "Remote granite climbing in Chequamegon National Forest; wilderness experience.",
        address: "13394 County Highway M, Cable, WI 54821",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 50,
        name: "Spooner Lake Cliffs",
        lat: 45.8236,
        lng: -91.8890,
        type: "Sport",
        difficulty: "5.8-5.12a",
        description: "Technical face climbing overlooking pristine lake; seasonal access restrictions.",
        address: "421 Walnut St, Spooner, WI 54801",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 51,
        name: "Flambeau River Canyon Route A",
        lat: 45.9456,
        lng: -90.2123,
        type: "Traditional",
        difficulty: "5.7",
        description: "15m traditional crack climb; good gear placements throughout.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 52,
        name: "Northwoods Granite Face B",
        lat: 45.9474,
        lng: -90.2148,
        type: "Sport",
        difficulty: "5.9",
        description: "18m sport route with technical face moves; recently rebolted.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 53,
        name: "Turtle Creek Boulder C",
        lat: 45.9492,
        lng: -90.2173,
        type: "Bouldering",
        difficulty: "V3",
        description: "6m overhanging boulder with powerful moves; local test piece.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 54,
        name: "Pine Lake Slab D",
        lat: 45.9510,
        lng: -90.2198,
        type: "Traditional",
        difficulty: "5.6",
        description: "12m friction slab; great for beginners learning slab technique.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 55,
        name: "Chequamegon Wall E",
        lat: 45.9528,
        lng: -90.2223,
        type: "Sport",
        difficulty: "5.10b",
        description: "22m sustained sport climb; pump factor high on upper section.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 56,
        name: "Forest Service Boulder F",
        lat: 45.9546,
        lng: -90.2248,
        type: "Bouldering",
        difficulty: "V4",
        description: "8m technical boulder requiring precise footwork; hidden gem.",
        address: "N15045 Flambeau Ave, Park Falls, WI 54552",
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: 'outdoor'
      },
      {
        id: 57,
        name: "Vertical Endeavors - Madison",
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
        id: 58,
        name: "Adventure Rock - Milwaukee",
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
        id: 59,
        name: "Boulder & Brews - Green Bay",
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
        id: 60,
        name: "Climb Zone - Appleton",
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
        id: 61,
        name: "Red Point Climbing - Eau Claire",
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
        id: 62,
        name: "The Depot Climbing - La Crosse",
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
        id: 63,
        name: "Momentum Climbing - Oshkosh",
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
        id: 64,
        name: "Vertical Limit - Kenosha",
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
        id: 65,
        name: "Adventure Rock - Brookfield",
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
        id: 66,
        name: "Boulders Climbing Gym - Downtown Madison",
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
        id: 67,
        name: "Rock Quest - Janesville",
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
        id: 68,
        name: "Summit Rock - Wausau",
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
        id: 69,
        name: "Granite Peak Climbing - Stevens Point",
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
        id: 70,
        name: "Vertical Adventures - Wisconsin Dells",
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
        id: 71,
        name: "Northwood Climbing - Superior",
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
        id: 72,
        name: "Hodag Dome - Rhinelander",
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
        id: 73,
        name: "Elevation Climbing - Burlington",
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
        id: 74,
        name: "Rock Steady - Watertown",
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
        id: 75,
        name: "Badger State Climbing - Fond du Lac",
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
        id: 76,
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