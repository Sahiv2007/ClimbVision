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
import { User, MapPin, Compass, Building } from "lucide-react";
import { useLocation } from "wouter";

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
  
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const saveProfile = () => {
    try {
      localStorage.setItem("userProfile", JSON.stringify(profileData));
      toast({
        title: "Profile Saved",
        description: "Your profile information has been updated",
      });
      setIsEditing(false);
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
  };
  
  const handleCancel = () => {
    try {
      const saved = localStorage.getItem("userProfile");
      if (saved) {
        setProfileData(JSON.parse(saved));
      } else {
        setProfileData(DEFAULT_PROFILE);
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error reverting profile data:", error);
    }
  };
  
  return (
    <div className="main-content p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">My Profile</h2>
        {!isEditing && (
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Edit Profile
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
                disabled={!isEditing}
                className={!isEditing ? "opacity-70" : ""}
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
            <Label htmlFor="location">Your Location (Zip/Postal Code)</Label>
            <div className="relative">
              <Input 
                id="location"
                value={profileData.location}
                onChange={(e) => updateField("location", e.target.value)}
                disabled={!isEditing}
                className={!isEditing ? "opacity-70" : ""}
                placeholder="90210"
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
                disabled={!isEditing}
                className={!isEditing ? "opacity-70" : ""}
                placeholder="Los Angeles"
              />
              <Compass className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="gym">Preferred Climbing Gym</Label>
            <div className="relative">
              <Input 
                id="gym"
                value={profileData.preferredGym}
                onChange={(e) => updateField("preferredGym", e.target.value)}
                disabled={!isEditing}
                className={!isEditing ? "opacity-70" : ""}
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
              disabled={!isEditing}
              className={`w-full p-2 rounded-md border ${!isEditing ? "opacity-70" : ""}`}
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
              disabled={!isEditing}
              className={`w-full p-2 rounded-md border ${!isEditing ? "opacity-70" : ""}`}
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
      
      {isEditing && (
        <div className="flex space-x-2 mt-6">
          <Button onClick={saveProfile} className="flex-1">
            Save Changes
          </Button>
          <Button onClick={handleCancel} variant="outline" className="flex-1">
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
};

export default UserProfile;