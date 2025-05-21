import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Save, User, MapPin, Compass, Building } from "lucide-react";
import { useLocation } from "wouter";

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

const UserProfile = () => {
  const [profileData, setProfileData] = useState<UserProfileData>(() => {
    try {
      const saved = localStorage.getItem("userProfile");
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch (error) {
      console.error("Error loading profile data:", error);
      return DEFAULT_PROFILE;
    }
  });
  
  // Track if any changes were made
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const saveProfile = () => {
    try {
      localStorage.setItem("userProfile", JSON.stringify(profileData));
      toast({
        title: "Profile Saved",
        description: "Your profile information has been updated",
      });
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Error Saving Profile",
        description: "There was a problem saving your profile",
        variant: "destructive",
      });
    }
  };
  
  const updateField = (field: keyof UserProfileData, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };
  
  return (
    <div className="main-content p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">My Profile</h2>
        {hasChanges && (
          <Button onClick={saveProfile} className="flex items-center gap-2">
            <Save className="h-4 w-4" /> Save Changes
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Manage your personal details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <Input 
                id="name"
                value={profileData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="Enter your name"
              />
              <User className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Location Settings</CardTitle>
          <CardDescription>
            This helps us find nearby climbing areas and routes for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Full Address</Label>
            <div className="relative">
              <Input 
                id="address"
                value={profileData.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="123 Mountain View Dr"
              />
              <MapPin className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <div className="relative">
              <Input 
                id="city"
                value={profileData.city}
                onChange={(e) => updateField("city", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="Los Angeles"
              />
              <Compass className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="location">Zip/Postal Code</Label>
            <div className="relative">
              <Input 
                id="location"
                value={profileData.location}
                onChange={(e) => updateField("location", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="90210"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude (optional)</Label>
              <Input 
                id="latitude"
                value={profileData.latitude}
                onChange={(e) => updateField("latitude", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="34.0522"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude (optional)</Label>
              <Input 
                id="longitude"
                value={profileData.longitude}
                onChange={(e) => updateField("longitude", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="-118.2437"
              />
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-1">
            For precise climbing location matches, you can add exact coordinates. 
            <Button variant="link" className="text-xs h-auto p-0 ml-1" onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    updateField("latitude", lat.toString());
                    updateField("longitude", lng.toString());
                    console.log("Got coordinates from browser:", lat, lng);
                    toast({
                      title: "Location Updated",
                      description: "Your current coordinates have been set!"
                    });
                  },
                  (error) => {
                    toast({
                      title: "Error Getting Location",
                      description: error.message,
                      variant: "destructive"
                    });
                  }
                );
              }
            }}>
              Use my current location
            </Button>
          </p>
          
          <div className="space-y-2">
            <Label htmlFor="gym">Preferred Climbing Gym</Label>
            <div className="relative">
              <Input 
                id="gym"
                value={profileData.preferredGym}
                onChange={(e) => updateField("preferredGym", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="Rock Climbing Center"
              />
              <Building className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Climbing Experience</CardTitle>
          <CardDescription>
            Tell us about your climbing preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="experience">Experience Level</Label>
            <select 
              id="experience"
              value={profileData.experience}
              onChange={(e) => updateField("experience", e.target.value)}
              className="w-full p-2 rounded-md border hover:border-primary/50 focus:border-primary"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Professional">Professional</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="climbingType">Favorite Climbing Type</Label>
            <select 
              id="climbingType"
              value={profileData.favoriteClimbingType}
              onChange={(e) => updateField("favoriteClimbingType", e.target.value)}
              className="w-full p-2 rounded-md border hover:border-primary/50 focus:border-primary"
            >
              <option value="Bouldering">Bouldering</option>
              <option value="Top Rope">Top Rope</option>
              <option value="Lead Climbing">Lead Climbing</option>
              <option value="Trad Climbing">Trad Climbing</option>
              <option value="Free Solo">Free Solo</option>
            </select>
          </div>
        </CardContent>
      </Card>
      
      {hasChanges && (
        <div className="fixed bottom-20 left-0 right-0 flex justify-center p-4 bg-background/80 backdrop-blur-sm z-10">
          <Button onClick={saveProfile} className="flex items-center gap-2 px-8">
            <Save className="h-4 w-4" /> Save Changes
          </Button>
        </div>
      )}
    </div>
  );
};

export default UserProfile;