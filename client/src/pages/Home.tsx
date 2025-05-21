import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { SavedRoute } from "@/types/types";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, ArrowRight, User, MapPin } from "lucide-react";
import { Link, useLocation } from "wouter";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";

const Home = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [, setLocation] = useLocation();
  
  // Load user profile if available
  useEffect(() => {
    try {
      const profileData = localStorage.getItem("userProfile");
      if (profileData) {
        const parsed = JSON.parse(profileData);
        setUserName(parsed.name || null);
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
    }
  }, []);
  
  // Get recent routes
  const { data: recentRoutes } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes'],
  });
  
  const handleRouteClick = (route: SavedRoute, e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedRoute(route);
    setAnalysisVisible(true);
  };
  
  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setSelectedRoute(null);
  };

  return (
    <div className="main-content p-4 overflow-y-auto">
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-bold mb-2">
          {userName ? `Welcome back, ${userName}!` : 'Welcome to ClimbVision!'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Analyze climbing routes and improve your skills
        </p>
      </div>
      
      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Link href="/camera">
          <Card className="cursor-pointer bg-primary/10 hover:bg-primary/20 transition-colors border-primary/20">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <div className="bg-primary/20 p-3 rounded-full mb-3 mt-2">
                <Camera className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-medium">Analyze Route</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Scan a climbing wall</p>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/profile">
          <Card className="cursor-pointer hover:bg-secondary/10 transition-colors">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <div className="bg-secondary/20 p-3 rounded-full mb-3 mt-2">
                <User className="h-8 w-8 text-secondary-foreground" />
              </div>
              <h3 className="font-medium">My Profile</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Set your preferences</p>
            </CardContent>
          </Card>
        </Link>
      </div>
      
      {/* Recent activity */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Recent Routes</h2>
          <Link href="/library">
            <Button variant="ghost" size="sm" className="text-primary flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        {recentRoutes && recentRoutes.length > 0 ? (
          <div className="space-y-3">
            {recentRoutes.slice(0, 3).map((route) => (
              <Card 
                key={route.id} 
                className="cursor-pointer hover:bg-secondary/5 transition-colors"
                onClick={(e) => handleRouteClick(route, e)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                      <img 
                        src={route.image} 
                        alt={route.name}
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{route.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {route.difficulty} • {route.routeType}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-secondary/5">
            <CardContent className="p-6 text-center">
              <p className="text-gray-500 dark:text-gray-400 mb-3">No routes analyzed yet</p>
              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90">
                  <Camera className="h-4 w-4 mr-2" />
                  Analyze Your First Route
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Nearby climbing areas */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Nearby Areas</h2>
          <Link href="/routes">
            <Button variant="ghost" size="sm" className="text-primary flex items-center gap-1">
              Explore <MapPin className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        <Card className="bg-secondary/5 border-none overflow-hidden">
          <div className="h-40 relative">
            <img 
              src="https://pixabay.com/get/gf158d882dd6b424121e9711124d1a12231c455018619b696d9a8ad15cfd675fe88397faaf55d0d74d3a7de7fcdc9be7bfb08d2f1b2829dee67c2934a71648c70_1280.jpg" 
              alt="Climbing areas map" 
              className="w-full h-full object-cover opacity-80" 
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30">
              <h3 className="text-white font-bold text-lg drop-shadow-lg mb-2">Find Climbing Spots</h3>
              <Link href="/profile">
                <Button size="sm" className="bg-primary/90 hover:bg-primary text-white">
                  Set My Location
                </Button>
              </Link>
            </div>
          </div>
          <CardContent className="p-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Discover popular climbing routes near you
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Route Analysis details sheet */}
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

export default Home;