import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SavedRoute } from "@/types/types";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";

const Library = () => {
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  
  const { data: routes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes'],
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
    <div className="p-4 pb-20">
      <h2 className="text-2xl font-bold mb-4">Your Routes</h2>
      
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-40 w-full" />
              <CardContent className="p-3">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-3 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : routes && routes.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {routes.map((route) => (
            <div 
              key={route.id} 
              className="relative rounded-lg overflow-hidden aspect-square shadow-md cursor-pointer"
              onClick={() => handleRouteClick(route)}
            >
              <img 
                src={route.image} 
                alt={route.name} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                <div className="pill bg-white text-dark text-xs mb-1">{route.difficulty}</div>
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

export default Library;
