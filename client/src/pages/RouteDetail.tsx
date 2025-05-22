import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Clock, Star, Navigation, Camera } from "lucide-react";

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

  useEffect(() => {
    // Get route data from URL parameters or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const routeId = urlParams.get('id');
    
    if (routeId) {
      // In a real app, this would fetch from an API
      // For now, we'll use the route ID to show sample data
      const sampleRoute: RouteDetailData = {
        id: parseInt(routeId),
        name: "Devil's Lake State Park",
        lat: 43.4221,
        lng: -89.7304,
        type: "Trad Climbing & Bouldering",
        difficulty: "5.3-5.12d",
        description: "Wisconsin's premier climbing destination featuring 500-foot quartzite bluffs with over 1,600 established routes. Devil's Lake offers everything from beginner-friendly top ropes to challenging multi-pitch traditional climbs and world-class bouldering.",
        imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
        address: "S5975 Park Rd, Baraboo, WI 53913",
        distance: "45 minutes drive",
        estimatedTime: "Full day",
        rating: 4.8,
        features: [
          "500+ established routes",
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
      };
      
      setRouteData(sampleRoute);
    }
  }, []);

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
      <div className="flex space-x-2">
        <Button onClick={handleGetDirections} className="flex-1">
          <Navigation className="h-4 w-4 mr-2" />
          Get Directions
        </Button>
        <Button variant="outline" className="flex-1">
          <Camera className="h-4 w-4 mr-2" />
          Analyze Route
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