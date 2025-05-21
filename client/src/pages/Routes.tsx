import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SavedRoute } from "@/types/types";
import { Search, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";

const Routes = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  
  const { data: popularRoutes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes/popular'],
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
      
      {/* Map preview */}
      <div className="rounded-lg overflow-hidden h-40 bg-gray-200 dark:bg-gray-700 relative shadow-md">
        <img 
          src="https://pixabay.com/get/gf158d882dd6b424121e9711124d1a12231c455018619b696d9a8ad15cfd675fe88397faaf55d0d74d3a7de7fcdc9be7bfb08d2f1b2829dee67c2934a71648c70_1280.jpg" 
          alt="Climbing areas map" 
          className="w-full h-full object-cover" 
        />
        <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center">
          <span className="text-white font-bold text-lg drop-shadow-lg mb-2">Nearby Climbing Areas</span>
          <Button size="sm" className="bg-primary/90 hover:bg-primary text-white" onClick={() => window.location.href = "/profile"}>
            Set My Location
          </Button>
        </div>
      </div>
      
      {/* Nearby routes */}
      <h3 className="font-bold text-lg">Popular Routes Nearby</h3>
      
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
      ) : popularRoutes && popularRoutes.length > 0 ? (
        <div className="space-y-3">
          {popularRoutes.map((route) => (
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
                      {route.distance ? `${route.distance} miles away` : 'Distance unknown'}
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
          <p className="text-gray-500 mb-4">No nearby routes found</p>
          <Button variant="default" onClick={() => window.location.href = "/"}>
            Analyze a New Route
          </Button>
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
