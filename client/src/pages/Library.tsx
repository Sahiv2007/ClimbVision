import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SavedRoute } from "@/types/types";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import { RouteRatingDialog } from "@/components/RouteRatingDialog";
import { Heart, Star, Users } from "lucide-react";

const Library = () => {
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"analyzed" | "dream">("analyzed");
  const [dreamRoutes, setDreamRoutes] = useState<any[]>([]);
  const [ratingRouteId, setRatingRouteId] = useState<number | null>(null);
  const [ratingRouteName, setRatingRouteName] = useState("");
  
  // Load dream routes from localStorage
  useEffect(() => {
    try {
      const dreamRoutesStr = localStorage.getItem("dreamRoutes");
      if (dreamRoutesStr) {
        setDreamRoutes(JSON.parse(dreamRoutesStr));
      }
    } catch (error) {
      console.error("Error loading dream routes:", error);
    }
  }, []);

  const { data: routes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes'],
  });
  
  const handleRouteClick = (route: SavedRoute) => {
    setSelectedRoute(route);
    setAnalysisVisible(true);
  };

  const handleDreamRouteClick = (route: any) => {
    // Navigate to route detail page
    window.location.href = `/route-detail?id=${route.id}`;
  };
  
  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setSelectedRoute(null);
  };

  return (
    <div className="main-content p-4 pb-20">
      <h2 className="text-2xl font-bold mb-4">Your Routes</h2>
      
      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        <Button 
          variant={activeTab === "analyzed" ? "default" : "ghost"}
          onClick={() => setActiveTab("analyzed")}
          className="flex-1"
        >
          Analyzed Routes
        </Button>
        <Button 
          variant={activeTab === "dream" ? "default" : "ghost"}
          onClick={() => setActiveTab("dream")}
          className="flex-1"
        >
          <Heart className="h-4 w-4 mr-1" />
          Dream Routes ({dreamRoutes.length})
        </Button>
      </div>

      {/* Analyzed Routes Tab */}
      {activeTab === "analyzed" && (
        <>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-32 w-full" />
                  <CardContent className="p-2">
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-3 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : routes && routes.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {routes.map((route) => (
                <div 
                  key={route.id} 
                  className="relative rounded-lg overflow-hidden shadow-md cursor-pointer h-44"
                  onClick={() => handleRouteClick(route)}
                >
                  <img 
                    src={route.image} 
                    alt={route.name} 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute top-2 right-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-white/80 backdrop-blur-sm hover:bg-white/90 text-gray-800 h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRatingRouteId(route.id);
                        setRatingRouteName(route.name);
                      }}
                    >
                      <Star className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                    <div className="pill bg-white dark:bg-gray-800 text-primary dark:text-primary text-xs mb-1">{route.difficulty}</div>
                    <p className="text-white text-sm font-medium">{route.name}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64">
              <p className="text-gray-500 mb-4">No saved routes yet</p>
              <Button variant="default" onClick={() => window.location.href = "/"}>
                Analyze a Route
              </Button>
            </div>
          )}
        </>
      )}

      {/* Dream Routes Tab */}
      {activeTab === "dream" && (
        <>
          {dreamRoutes.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {dreamRoutes.map((route) => (
                <div 
                  key={route.id} 
                  className="relative rounded-lg overflow-hidden shadow-md cursor-pointer h-44"
                  onClick={() => handleDreamRouteClick(route)}
                >
                  <img 
                    src={route.image} 
                    alt={route.name} 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute top-2 right-2">
                    <Heart className="h-5 w-5 text-red-500 fill-current" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                    <div className="pill bg-white dark:bg-gray-800 text-primary dark:text-primary text-xs mb-1">{route.difficulty}</div>
                    <p className="text-white text-sm font-medium">{route.name}</p>
                    <p className="text-white text-xs opacity-80">Added {new Date(route.addedDate).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="mb-4">
                <Heart className="mx-auto h-12 w-12 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4">No dream routes yet</p>
              <p className="text-sm text-gray-400 mb-4">Explore climbing areas and add routes you want to climb!</p>
              <Button variant="default" onClick={() => window.location.href = "/routes"}>
                Explore Routes
              </Button>
            </div>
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

      <RouteRatingDialog
        routeId={ratingRouteId}
        routeName={ratingRouteName}
        onClose={() => {
          setRatingRouteId(null);
          setRatingRouteName("");
        }}
      />
    </div>
  );
};

export default Library;
