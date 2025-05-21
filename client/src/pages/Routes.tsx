import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SavedRoute } from "@/types/types";
import { Search, Filter, MapPin, LocateFixed } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import ClimbingMap from "@/components/ClimbingMap";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface UserProfileData {
  name: string;
  location: string;
  city: string;
  preferredGym: string;
  experience: string;
  favoriteClimbingType: string;
}

const DEFAULT_PROFILE: UserProfileData = {
  name: "",
  location: "",
  city: "",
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
  const [mapUrl, setMapUrl] = useState<string>(
    "https://pixabay.com/get/gf158d882dd6b424121e9711124d1a12231c455018619b696d9a8ad15cfd675fe88397faaf55d0d74d3a7de7fcdc9be7bfb08d2f1b2829dee67c2934a71648c70_1280.jpg"
  );
  const { toast } = useToast();
  
  // Load user profile to get location
  useEffect(() => {
    try {
      const profileDataStr = localStorage.getItem("userProfile");
      if (profileDataStr) {
        const profileData = JSON.parse(profileDataStr) as UserProfileData;
        setUserLocation(profileData.location || null);
        setUserCity(profileData.city || null);
        
        // If we have a location, update the map
        if (profileData.location || profileData.city) {
          const locationQuery = profileData.city || profileData.location;
          if (locationQuery) {
            // Set a more specific map URL based on location
            // For a real app, we would use a mapping API like Google Maps
            const cityMaps: {[key: string]: string} = {
              "Los Angeles": "https://pixabay.com/get/g8dcc5c8c34b1ebba9de7ed4e2e4b8bb42be68e43f6a7d8d9dfafd46e71b43ac6f8d7fd0da0a4ed6ae6262da60b33c63e6bdd5a594d9b5db6f3e1e5f0fd5d41b5_1280.jpg",
              "New York": "https://pixabay.com/get/g0e4b0aeb5d2bad0e4adc6835df88cd0e40a2a52cc4883ef0a63ee6e9e3d3df21fcc8b8c5e19b0ee0d2e0ebd15edb28fc1fce1ee87cea57ad81f82dd26ab01ff2_1280.jpg",
              "Boulder": "https://pixabay.com/get/gebddcb9ef4aa3c40d7aa84a6f1c79af1d1876a0c2d4cb39e5d693c9ad9f1cd0da83a486ab73bf28bd889b8347a6ac2c01ef9a68c3bc7eacb1b7f63323a32db12_1280.jpg",
              "Yosemite": "https://pixabay.com/get/g93eadaf9428cbb24f3f7e2f0a50cce4efec9c51a98ea1ae65a2e8e8a67c53e8aca1acbb4e09cccbf2d81d4ec1b92a2835b5d18f9b83e5fa4beb4aa86de68f50e_1280.jpg",
              "Salt Lake City": "https://pixabay.com/get/gdf6b483f2b5cfee5afb0c8d83b7b27f35b8c3bcadbff41f9ddba3bc0de4c6eba2d0f29eacb32a969e1c4511aff7bc4d5e6a4b7673c9fa6acc622ea889ef1ee61_1280.jpg"
            };
            
            // Try to match city name or postal code to a specific image
            if (profileData.city && cityMaps[profileData.city]) {
              setMapUrl(cityMaps[profileData.city]);
            } else {
              // Default to a generic climbing area image for other locations
              setMapUrl("https://pixabay.com/get/gaef1e58d41c9a5ca2a4f5a8aeb37ee723a8ae81be4eae507e7d63b96f32ffeb9ac5a5c4bfc9c87f6c78f6e7f49bd63e2a1c1249b5ff34fd1e2c9d9d1d0c84bf_1280.jpg");
            }
          }
        }
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
    }
  }, []);
  
  // Get routes from API
  const { data: popularRoutes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes/popular'],
  });
  
  // Filter routes based on search query if provided
  const filteredRoutes = popularRoutes?.filter(route => {
    if (!searchQuery) return true;
    return route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
      <div className="flex space-x-2">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Search routes"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-300" />
        </div>
        <Button className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 p-2 rounded-lg">
          <Filter className="h-5 w-5" />
        </Button>
      </div>
      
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
              ? "Click on markers to explore climbing spots" 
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
      
      {/* Interactive Map */}
      <div className="mb-6">
        <ClimbingMap userLocation={userLocation || undefined} userCity={userCity || undefined} />
      </div>
      
      {/* Nearby routes */}
      <h3 className="font-bold text-lg">
        {userCity || userLocation ? `Routes Near ${userCity || userLocation}` : 'Popular Routes'}
      </h3>
      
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
