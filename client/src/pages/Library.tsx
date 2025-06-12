import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SavedRoute } from "@/types/types";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import { Edit2, Check, X, Target, Camera } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const Library = () => {
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: routes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes'],
  });

  // Mutation to update route name
  const updateRouteMutation = useMutation({
    mutationFn: async ({ routeId, name }: { routeId: number; name: string }) => {
      return await apiRequest("PATCH", `/api/routes/${routeId}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/routes'] });
      setEditingRouteId(null);
      setEditingName("");
      toast({
        title: "Route Updated",
        description: "Route name has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update route name",
        variant: "destructive",
      });
    },
  });

  const handleRouteClick = (route: SavedRoute) => {
    setSelectedRoute(route);
    setAnalysisVisible(true);
  };

  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setSelectedRoute(null);
  };

  const startEditing = (route: SavedRoute) => {
    setEditingRouteId(route.id);
    setEditingName(route.name);
  };

  const cancelEditing = () => {
    setEditingRouteId(null);
    setEditingName("");
  };

  const saveRouteName = () => {
    if (editingRouteId && editingName.trim()) {
      updateRouteMutation.mutate({ 
        routeId: editingRouteId, 
        name: editingName.trim() 
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveRouteName();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  if (isLoading) {
    return (
      <div className="main-content p-4 pb-20">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Target className="w-8 h-8 text-primary" />
            My Routes
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            All your analyzed climbing routes
          </p>
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="w-16 h-16 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="main-content p-4 pb-20">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Target className="w-8 h-8 text-primary" />
          My Routes
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          All your analyzed climbing routes
        </p>
      </div>

      {routes && routes.length > 0 ? (
        <div className="space-y-4">
          {routes.map((route) => (
            <Card key={route.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 cursor-pointer"
                       onClick={() => handleRouteClick(route)}>
                    <img 
                      src={route.image} 
                      alt={route.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform" 
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    {editingRouteId === route.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={handleKeyPress}
                          className="text-lg font-medium"
                          placeholder="Route name"
                          autoFocus
                        />
                        <Button
                          onClick={saveRouteName}
                          size="sm"
                          disabled={updateRouteMutation.isPending}
                          className="flex-shrink-0"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={cancelEditing}
                          variant="ghost"
                          size="sm"
                          className="flex-shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-medium truncate cursor-pointer"
                            onClick={() => handleRouteClick(route)}>
                          {route.name}
                        </h3>
                        <Button
                          onClick={() => startEditing(route)}
                          variant="ghost"
                          size="sm"
                          className="flex-shrink-0"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {route.difficulty} • {route.routeType}
                    </p>
                    
                    {route.location && (
                      <p className="text-xs text-gray-400 mt-1">
                        📍 {route.location}
                      </p>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => handleRouteClick(route)}
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0"
                  >
                    View Analysis
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-secondary/5">
          <CardContent className="p-8 text-center">
            <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">No routes analyzed yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Start analyzing climbing routes to build your personal library
            </p>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90">
                <Camera className="h-4 w-4 mr-2" />
                Analyze Your First Route
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Route Analysis Sheet */}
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