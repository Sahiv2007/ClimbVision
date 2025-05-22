import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Clock, Star, Navigation, Camera, Heart, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface RouteDetailData {
  id: number;
  name: string;
  lat: number;
  lng: number;
  type: string;
  difficulty: string;
  description: string;
  imageUrl: string;
  address?: string;
  distance?: string;
  estimatedTime?: string;
  rating?: number;
  features?: string[];
  approaches?: string[];
}

const RouteDetail = () => {
  const [, setLocation] = useLocation();
  const [routeData, setRouteData] = useState<RouteDetailData | null>(null);
  const [isInDreamRoutes, setIsInDreamRoutes] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Get route data from URL parameters or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const routeId = urlParams.get('id');
    
    if (routeId) {
      // Real Wisconsin climbing locations data
      const wisconsinRoutes: {[key: string]: RouteDetailData} = {
        "1": {
          id: 1,
          name: "Devil's Lake State Park",
          lat: 43.4221,
          lng: -89.7304,
          type: "Trad Climbing & Bouldering",
          difficulty: "5.3-5.12d",
          description: "Wisconsin's premier climbing destination featuring 500-foot quartzite bluffs with over 1,600 established routes. Devil's Lake offers everything from beginner-friendly top ropes to challenging multi-pitch traditional climbs and world-class bouldering.",
          imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "S5975 Park Rd, Baraboo, WI 53913",
          distance: "45 minutes drive",
          estimatedTime: "Full day",
          rating: 4.8,
          features: [
            "1,600+ established routes",
            "Quartzite rock formation", 
            "Multiple difficulty levels",
            "Beautiful lake views",
            "Camping available",
            "Visitor center"
          ],
          approaches: [
            "East Bluff: Park at East Bluff parking lot, 10-minute hike to base",
            "West Bluff: Park at North Shore parking, 15-minute approach",
            "Balanced Rock: Access from South Shore, moderate 20-minute hike"
          ]
        },
        "2": {
          id: 2,
          name: "Rib Mountain State Park",
          lat: 44.9289,
          lng: -89.6940,
          type: "Sport Climbing",
          difficulty: "5.6-5.11a",
          description: "Quartzite climbing on Wisconsin's highest peak. Features both traditional and sport routes with beautiful views of central Wisconsin.",
          imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "4200 Park Rd, Wausau, WI 54401",
          distance: "2 hours drive",
          estimatedTime: "Half to full day",
          rating: 4.3,
          features: [
            "Wisconsin's highest peak",
            "Quartzite formations",
            "Sport and trad routes",
            "Scenic overlooks",
            "Hiking trails"
          ],
          approaches: [
            "Main parking area: Short 5-minute walk to climbing areas",
            "Summit trail access: Longer approach but better views"
          ]
        },
        "3": {
          id: 3,
          name: "Blue Mounds State Park",
          lat: 43.0234,
          lng: -89.8487,
          type: "Bouldering",
          difficulty: "V0-V8",
          description: "Excellent bouldering on quartzite formations. Popular day trip destination with varied problems for all skill levels.",
          imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "4350 Mounds Park Rd, Blue Mounds, WI 53517",
          distance: "1 hour drive",
          estimatedTime: "Half day",
          rating: 4.1,
          features: [
            "Quartzite boulders",
            "Various difficulty levels",
            "Day use area",
            "Prairie restoration",
            "Wildlife viewing"
          ],
          approaches: [
            "Main trail: 15-minute hike to boulder field",
            "Back entrance: Shorter but steeper approach"
          ]
        },
        "4": {
          id: 4,
          name: "Pewit's Nest",
          lat: 43.4890,
          lng: -89.8624,
          type: "Ice Climbing",
          difficulty: "WI2-WI4",
          description: "Wisconsin's premier ice climbing destination in winter. Stunning gorge with reliable ice formation and multiple routes.",
          imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "E11412 Pewits Nest Rd, Baraboo, WI 53913",
          distance: "50 minutes drive",
          estimatedTime: "Half day",
          rating: 4.6,
          features: [
            "Premier ice climbing",
            "Reliable winter conditions",
            "Stunning gorge setting",
            "Multiple ice routes",
            "Photography opportunities"
          ],
          approaches: [
            "Parking area: 10-minute hike down into gorge",
            "Winter access: Follow marked trail, ice conditions vary"
          ]
        },
        "5": {
          id: 5,
          name: "Interstate State Park",
          lat: 45.3943,
          lng: -92.6468,
          type: "Traditional Climbing",
          difficulty: "5.4-5.10c",
          description: "Historic climbing area on the St. Croix River with basalt formations. Known for classic traditional routes and beautiful river views.",
          imageUrl: "https://images.unsplash.com/photo-1464822759844-d150baec95b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "307 Milltown Rd, St. Croix Falls, WI 54024",
          distance: "3.5 hours drive",
          estimatedTime: "Full day",
          rating: 4.4,
          features: [
            "Historic climbing area",
            "Basalt rock formations",
            "St. Croix River views",
            "Traditional routes",
            "Geological significance"
          ],
          approaches: [
            "River access: Park near visitor center, 5-minute walk",
            "Upper cliffs: Longer approach but more routes"
          ]
        },
        "6": {
          id: 6,
          name: "Balanced Rock (Holy Hill)",
          lat: 43.3297,
          lng: -88.3431,
          type: "Bouldering",
          difficulty: "V1-V6",
          description: "Local bouldering spot near your location with interesting granite problems. Great for quick sessions and training.",
          imageUrl: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
          address: "1525 Carmel Rd, Hubertus, WI 53033",
          distance: "25 minutes drive",
          estimatedTime: "2-3 hours",
          rating: 3.8,
          features: [
            "Close to your location",
            "Granite boulders",
            "Quick training sessions",
            "Varied problems",
            "Peaceful setting"
          ],
          approaches: [
            "Main parking: Short walk to boulder areas",
            "Back trail: Alternative access with fewer people"
          ]
        }
      };
      
      const routeData = wisconsinRoutes[routeId];
      if (routeData) {
        setRouteData(routeData);
        
        // Check if this route is already in dream routes
        const dreamRoutes = JSON.parse(localStorage.getItem("dreamRoutes") || "[]");
        setIsInDreamRoutes(dreamRoutes.some((route: any) => route.id === routeData.id));
      }
    }
  }, []);

  const handleAddToDreamRoutes = () => {
    if (!routeData) return;
    
    try {
      const dreamRoutes = JSON.parse(localStorage.getItem("dreamRoutes") || "[]");
      
      if (isInDreamRoutes) {
        // Remove from dream routes
        const updatedRoutes = dreamRoutes.filter((route: any) => route.id !== routeData.id);
        localStorage.setItem("dreamRoutes", JSON.stringify(updatedRoutes));
        setIsInDreamRoutes(false);
        toast({
          title: "Removed from Dream Routes",
          description: `${routeData.name} has been removed from your dream routes`
        });
      } else {
        // Add to dream routes
        const dreamRoute = {
          id: routeData.id,
          name: routeData.name,
          location: routeData.address || `${routeData.lat}, ${routeData.lng}`,
          type: routeData.type,
          difficulty: routeData.difficulty,
          image: routeData.imageUrl,
          addedDate: new Date().toISOString()
        };
        
        dreamRoutes.push(dreamRoute);
        localStorage.setItem("dreamRoutes", JSON.stringify(dreamRoutes));
        setIsInDreamRoutes(true);
        toast({
          title: "Added to Dream Routes!",
          description: `${routeData.name} has been added to your dream routes`
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update dream routes",
        variant: "destructive"
      });
    }
  };

  const handleGetDirections = () => {
    if (routeData) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${routeData.lat},${routeData.lng}`;
      window.open(url, '_blank');
    }
  };

  if (!routeData) {
    return (
      <div className="main-content p-4 pb-20">
        <div className="flex items-center mb-4">
          <Button variant="ghost" onClick={() => setLocation("/routes")} className="mr-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content p-4 pb-20 space-y-4">
      {/* Header */}
      <div className="flex items-center mb-4">
        <Button variant="ghost" onClick={() => setLocation("/routes")} className="mr-2">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">{routeData.name}</h1>
      </div>

      {/* Hero Image */}
      <div className="relative h-64 rounded-lg overflow-hidden">
        <img 
          src={routeData.imageUrl} 
          alt={routeData.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-black/50 text-white">
            {routeData.type}
          </Badge>
        </div>
        <div className="absolute bottom-4 left-4">
          <div className="flex items-center space-x-2">
            {routeData.rating && (
              <div className="flex items-center bg-black/50 text-white px-2 py-1 rounded">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                <span className="text-sm font-medium">{routeData.rating}</span>
              </div>
            )}
            <Badge className="bg-primary/90">{routeData.difficulty}</Badge>
          </div>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3 flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-gray-500">Distance</p>
              <p className="font-medium">{routeData.distance}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 flex items-center space-x-2">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-gray-500">Time Needed</p>
              <p className="font-medium">{routeData.estimatedTime}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={handleGetDirections} className="col-span-1">
          <Navigation className="h-4 w-4 mr-2" />
          Get Directions
        </Button>
        <Button variant="outline" onClick={() => setLocation("/camera")}>
          <Camera className="h-4 w-4 mr-2" />
          Analyze Route
        </Button>
        <Button 
          variant={isInDreamRoutes ? "default" : "outline"} 
          onClick={handleAddToDreamRoutes}
          className="col-span-2"
        >
          <Heart className={`h-4 w-4 mr-2 ${isInDreamRoutes ? 'fill-current' : ''}`} />
          {isInDreamRoutes ? "Remove from Dream Routes" : "Add to Dream Routes"}
        </Button>
      </div>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>About This Location</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300">{routeData.description}</p>
          {routeData.address && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm">
                <MapPin className="h-4 w-4 inline mr-1" />
                {routeData.address}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {routeData.features?.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Approach Information */}
      <Card>
        <CardHeader>
          <CardTitle>How to Get There</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {routeData.approaches?.map((approach, index) => (
              <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm">{approach}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RouteDetail;