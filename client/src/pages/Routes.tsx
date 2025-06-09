import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SavedRoute } from "@/types/types";
import { Search, Filter, MapPin, LocateFixed } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import MapView from "@/components/MapView";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface UserProfileData {
  name: string;
  location: string;
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  preferredGym: string;
  experience: string;
  favoriteClimbingType: string;
}

const DEFAULT_PROFILE: UserProfileData = {
  name: "",
  location: "",
  city: "",
  address: "",
  latitude: "",
  longitude: "",
  preferredGym: "",
  experience: "Beginner",
  favoriteClimbingType: "Bouldering"
};

const Routes = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<string | null>(null);
  const [userCity, setUserCity] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);
  const [routeTypeFilter, setRouteTypeFilter] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"nearby" | "dream">("nearby");
  const [dreamRoutes, setDreamRoutes] = useState<any[]>([]);
  const { toast } = useToast();
  
  const [userCoordinates, setUserCoordinates] = useState<[number, number] | null>(null);
  
  // Load user profile and dream routes
  useEffect(() => {
    try {
      const profileDataStr = localStorage.getItem("userProfile");
      if (profileDataStr) {
        const profileData = JSON.parse(profileDataStr) as UserProfileData;
        setUserLocation(profileData.location || null);
        setUserCity(profileData.city || null);
        
        // Set coordinates if available
        if (profileData.latitude && profileData.longitude) {
          const lat = parseFloat(profileData.latitude);
          const lng = parseFloat(profileData.longitude);
          if (!isNaN(lat) && !isNaN(lng)) {
            console.log("Setting user coordinates:", [lat, lng]);
            setUserCoordinates([lat, lng]);
          }
        } else {
          console.log("No coordinates found in profile data");
          // Default coordinates based on city
          if (profileData.city) {
            const cityCoords = {
              "Los Angeles": [34.0522, -118.2437],
              "New York": [40.7128, -74.0060],
              "Boulder": [40.0150, -105.2705],
              "Yosemite": [37.8651, -119.5383],
            };
            
            const coords = cityCoords[profileData.city as keyof typeof cityCoords];
            if (coords) {
              console.log("Using default city coordinates:", coords);
              setUserCoordinates([coords[0], coords[1]]);
            }
          }
        }
      }
      
      // Load dream routes
      const dreamRoutesStr = localStorage.getItem("dreamRoutes");
      if (dreamRoutesStr) {
        setDreamRoutes(JSON.parse(dreamRoutesStr));
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
    }
  }, []);
  
  // Wisconsin climbing locations for search
  const wisconsinClimbingAreas = [
    { name: "Devil's Lake State Park", lat: 43.4221, lng: -89.7304, id: 1 },
    { name: "Rib Mountain State Park", lat: 44.9289, lng: -89.6940, id: 2 },
    { name: "Blue Mounds State Park", lat: 43.0234, lng: -89.8487, id: 3 },
    { name: "Pewit's Nest", lat: 43.4890, lng: -89.8624, id: 4 },
    { name: "Interstate State Park", lat: 45.3943, lng: -92.6468, id: 5 },
    { name: "Balanced Rock", lat: 43.3297, lng: -88.3431, id: 6 },
    { name: "Holy Hill", lat: 43.3297, lng: -88.3431, id: 6 }
  ];

  // Fuzzy search function for misspellings
  const fuzzyMatch = (query: string, target: string) => {
    const queryLower = query.toLowerCase();
    const targetLower = target.toLowerCase();
    
    // Direct match
    if (targetLower.includes(queryLower)) return true;
    
    // Check for common misspellings and variations
    const variations = {
      "devils": ["devil's", "devils", "devil"],
      "devil": ["devil's", "devils", "devil"],
      "lake": ["lake", "lke"],
      "rib": ["rib", "ribb"],
      "mountain": ["mountain", "mountian", "mtn"],
      "blue": ["blue", "blu"],
      "mounds": ["mounds", "monds"],
      "pewits": ["pewit's", "pewits", "pewit"],
      "nest": ["nest", "nst"],
      "interstate": ["interstate", "interstat", "inter state"],
      "balanced": ["balanced", "balenced"],
      "rock": ["rock", "rok"],
      "holy": ["holy", "holey"],
      "hill": ["hill", "hil"]
    };
    
    // Check variations
    for (const [key, vals] of Object.entries(variations)) {
      if (queryLower.includes(key)) {
        for (const val of vals) {
          if (targetLower.includes(val)) return true;
        }
      }
    }
    
    // Simple character distance check for typos
    if (Math.abs(queryLower.length - targetLower.length) <= 2) {
      let matches = 0;
      const minLength = Math.min(queryLower.length, targetLower.length);
      for (let i = 0; i < minLength; i++) {
        if (queryLower[i] === targetLower[i]) matches++;
      }
      return matches / minLength > 0.6;
    }
    
    return false;
  };
  
  // Handle search with map location update
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (query.length > 2) {
      // Search Wisconsin climbing areas
      const matchingArea = wisconsinClimbingAreas.find(area => 
        fuzzyMatch(query, area.name)
      );
      
      if (matchingArea) {
        // Update map location to the found climbing area
        setUserCoordinates([matchingArea.lat, matchingArea.lng]);
        toast({
          title: "Location Found!",
          description: `Map updated to show ${matchingArea.name}`,
        });
      }
    }
  };

  // Get routes from API
  const { data: popularRoutes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes/popular'],
  });
  
  // Filter routes based on search query if provided
  const filteredRoutes = popularRoutes?.filter(route => {
    if (!searchQuery) return true;
    return fuzzyMatch(searchQuery, route.name) ||
           route.difficulty.toLowerCase().includes(searchQuery.toLowerCase()) ||
           route.routeType.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  // Calculate mock distances based on location
  const routesWithDistance = filteredRoutes?.map(route => {
    // In a real app, we would do actual distance calculations here
    if (userLocation) {
      // For the demo, assign mock distances based on route ID
      const fixedDistances = [1.2, 3.5, 0.8, 5.2, 2.7];
      const distance = fixedDistances[route.id % fixedDistances.length];
      return {...route, distance};
    }
    return route;
  });
  
  const handleRouteClick = (route: SavedRoute) => {
    setSelectedRoute(route);
    setAnalysisVisible(true);
  };
  
  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setSelectedRoute(null);
  };

  return (
    <div className="main-content p-4 pb-20 space-y-4">
      {/* Search and filter section */}
      <div className="flex flex-col space-y-3">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Search routes or locations (try: devils lake, rib mountain)"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-300" />
          </div>
          <Button 
            className={`bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 p-2 rounded-lg ${showFilters ? 'bg-primary/20 dark:bg-primary/20' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className={`h-5 w-5 ${showFilters ? 'text-primary' : ''}`} />
          </Button>
        </div>
        
        {/* Expandable filters */}
        {showFilters && (
          <Card className="p-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Difficulty</label>
                <select 
                  className="w-full p-2 rounded-md border bg-background"
                  value={difficultyFilter || ''}
                  onChange={(e) => setDifficultyFilter(e.target.value || null)}
                >
                  <option value="">All Difficulties</option>
                  <option value="beginner">Beginner (V0-V2)</option>
                  <option value="intermediate">Intermediate (V3-V5)</option>
                  <option value="advanced">Advanced (V6-V8)</option>
                  <option value="expert">Expert (V9+)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <select 
                  className="w-full p-2 rounded-md border bg-background"
                  value={routeTypeFilter || ''}
                  onChange={(e) => setRouteTypeFilter(e.target.value || null)}
                >
                  <option value="">All Types</option>
                  <option value="Bouldering">Bouldering</option>
                  <option value="Sport">Sport Climbing</option>
                  <option value="Trad">Trad Climbing</option>
                  <option value="Top Rope">Top Rope</option>
                  <option value="Multi-pitch">Multi-pitch</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end mt-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setDifficultyFilter(null);
                  setRouteTypeFilter(null);
                }}
                className="mr-2"
              >
                Reset
              </Button>
              <Button 
                size="sm"
                onClick={() => {
                  // Apply filters and close
                  toast({
                    title: "Filters Applied",
                    description: "Showing filtered climbing routes"
                  });
                  setShowFilters(false);
                }}
              >
                Apply Filters
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        <Button 
          variant={activeTab === "nearby" ? "default" : "ghost"}
          onClick={() => setActiveTab("nearby")}
          className="flex-1"
        >
          Nearby Routes
        </Button>
        <Button 
          variant={activeTab === "dream" ? "default" : "ghost"}
          onClick={() => setActiveTab("dream")}
          className="flex-1"
        >
          Dream Routes ({dreamRoutes.length})
        </Button>
      </div>
      
      {/* Content based on active tab */}
      {activeTab === "nearby" && (
        <>
          {/* Location Header */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-bold mb-1">
                {userCity || userLocation ? (
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-1 text-primary" />
                    {userCity || userLocation}
                  </div>
                ) : (
                  "Climbing Areas"
                )}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {userCity || userLocation 
                  ? "Pan and zoom the map to explore climbing spots near you" 
                  : "Set your location to find nearby climbing areas"}
              </p>
            </div>
            
            <Link href="/profile">
              <Button size="sm" className="bg-primary/90 hover:bg-primary text-white flex items-center gap-1">
                {userCity || userLocation ? (
                  <>
                    <LocateFixed className="h-4 w-4" /> Update Location
                  </>
                ) : (
                  "Set My Location"
                )}
              </Button>
            </Link>
          </div>
        </>
      )}

      {activeTab === "dream" && (
        <div className="mb-4">
          <h2 className="text-xl font-bold mb-1">Dream Routes</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Routes you want to climb in the future
          </p>
        </div>
      )}
      
      {/* Interactive Map - only show for nearby tab */}
      {activeTab === "nearby" && (
        <div className="mb-6 relative z-0">
          <MapView 
            userCity={userCity || undefined}
            userCoordinates={userCoordinates || undefined}
            difficultyFilter={difficultyFilter}
            routeTypeFilter={routeTypeFilter}
          />
        </div>
      )}
      
      {/* Section headers */}
      {activeTab === "nearby" && (
        <h3 className="font-bold text-lg mb-4">
          {userCity || userLocation ? `Routes Near ${userCity || userLocation}` : 'Popular Routes'}
        </h3>
      )}
      
      {/* Nearby Routes Tab Content */}
      {activeTab === "nearby" && (
        <>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <Card key={i} className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow">
                  <Skeleton className="w-24 h-24" />
                  <CardContent className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <Skeleton className="h-4 w-32 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-6 w-12 rounded-full" />
                    </div>
                    <div className="flex items-center mt-2">
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : routesWithDistance && routesWithDistance.length > 0 ? (
            <div className="space-y-3">
              {routesWithDistance.map((route) => (
                <div 
                  key={route.id}
                  className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow cursor-pointer"
                  onClick={() => handleRouteClick(route)}
                >
                  <img 
                    src={route.image} 
                    alt={route.name}
                    className="w-24 h-24 object-cover" 
                  />
                  <div className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{route.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {route.distance ? `${route.distance} miles away` : userLocation ? 'Distance unavailable' : 'Set location to see distance'}
                        </p>
                      </div>
                      <div className="pill bg-gray-100 dark:bg-gray-700 text-primary text-xs">{route.difficulty}</div>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <svg className="h-4 w-4 text-warning fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                      <span className="ml-1">4.8</span>
                      <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                      <span>{route.holds.length} holds</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-gray-500 mb-4">
                {searchQuery ? 'No routes match your search' : userLocation ? 'No routes found in your area' : 'No nearby routes found'}
              </p>
              <Link href="/camera">
                <Button variant="default">
                  Analyze a New Route
                </Button>
              </Link>
            </Card>
          )}
        </>
      )}

      {/* Dream Routes Tab Content */}
      {activeTab === "dream" && (
        <>
          {dreamRoutes.length > 0 ? (
            <div className="space-y-3">
              {dreamRoutes.map((route) => (
                <div 
                  key={route.id}
                  className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow cursor-pointer"
                  onClick={() => window.location.href = `/route-detail?id=${route.id}`}
                >
                  <img 
                    src={route.image} 
                    alt={route.name}
                    className="w-24 h-24 object-cover" 
                  />
                  <div className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{route.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {route.location}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Added: {new Date(route.addedDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="pill bg-gray-100 dark:bg-gray-700 text-primary text-xs">{route.difficulty}</div>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{route.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <div className="mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <p className="text-gray-500 mb-4">
                No dream routes yet! Start exploring climbing locations and add routes you want to climb.
              </p>
              <div className="flex space-x-2 justify-center">
                <Button variant="outline" onClick={() => setActiveTab("nearby")}>
                  Explore Routes
                </Button>
                <Link href="/camera">
                  <Button variant="default">
                    Analyze a Route
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </>
      )}
      
      {selectedRoute && (
        <RouteAnalysisSheet
          analysis={selectedRoute}
          image={selectedRoute.image}
          onClose={closeAnalysis}
          visible={analysisVisible}
        />
      )}
    </div>
  );
};

export default Routes;
