import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Upload, User, MapPin, Target } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { setPendingImage } from "@/lib/pendingImage";
import CameraComponent from "@/components/Camera";
import ProfileCompletionPrompt from "@/components/ProfileCompletionPrompt";

const Home = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(() => {
    return sessionStorage.getItem('profilePromptDismissed') === 'true';
  });
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();

  // Load user profile data
  const { data: userProfile } = useQuery<{ nickname?: string | null; firstName?: string | null }>({
    queryKey: ['/api/user/profile'],
    enabled: isAuthenticated && !!user,
  });

  const handlePromptDismiss = () => {
    setPromptDismissed(true);
    sessionStorage.setItem('profilePromptDismissed', 'true');
  };
  
  const handleCameraCapture = (imageSrc: string) => {
    // Hand the captured image to the camera view, which analyzes it on arrival
    setPendingImage(imageSrc);
    setLocation("/camera");
  };

  const handleOpenGallery = () => {
    // Open file input for gallery selection
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imageSrc = event.target?.result as string;
          setPendingImage(imageSrc);
          setLocation("/camera");
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  if (showCamera) {
    return (
      <div className="main-content">
        <CameraComponent
          onCapture={handleCameraCapture}
          onOpenGallery={handleOpenGallery}
        />
      </div>
    );
  }

  return (
    <div className="main-content p-4 overflow-y-auto">
      {/* My Profile Section */}
      <Card className="mb-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="bg-primary/20 p-3 rounded-full">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {isAuthenticated && userProfile ? 
                  `Welcome back, ${userProfile.nickname || userProfile.firstName || 'Climber'}!` : 
                  'Welcome to ClimbVision!'}
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                {user?.isGuest ? 'Exploring as guest' : 'Ready to analyze some routes?'}
              </p>
            </div>
            <Link href="/profile">
              <Button variant="outline" size="sm">
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Instructions Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            Route Analysis
          </CardTitle>
          <CardDescription>
            Upload or take a photo/video of your climbing route to get AI analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button 
              onClick={() => setShowCamera(true)}
              className="bg-primary hover:bg-primary/90 h-14"
            >
              <Camera className="h-6 w-6 mr-3" />
              <div className="text-left">
                <div className="font-medium">Take Photo</div>
                <div className="text-xs opacity-90">Use your camera</div>
              </div>
            </Button>
            
            <Button 
              onClick={handleOpenGallery}
              variant="outline"
              className="h-14"
            >
              <Upload className="h-6 w-6 mr-3" />
              <div className="text-left">
                <div className="font-medium">Upload Photo</div>
                <div className="text-xs opacity-70">From gallery</div>
              </div>
            </Button>
          </div>
          
          <div className="bg-secondary/10 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Tips for better analysis:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Ensure good lighting on the climbing wall</li>
              <li>• Include the entire route from start to finish</li>
              <li>• Keep the camera steady and avoid blurry photos</li>
              <li>• Make sure holds are clearly visible</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Quick Access */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/library">
          <Card className="cursor-pointer hover:bg-secondary/10 transition-colors">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <div className="bg-secondary/20 p-3 rounded-full mb-3">
                <Target className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="font-medium">My Routes</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">View analyzed routes</p>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/routes">
          <Card className="cursor-pointer hover:bg-secondary/10 transition-colors">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <div className="bg-secondary/20 p-3 rounded-full mb-3">
                <MapPin className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="font-medium">Find Routes</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Discover nearby spots</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Profile Completion Prompt */}
      <ProfileCompletionPrompt 
        userProfile={userProfile}
        isVisible={isAuthenticated && !promptDismissed}
        onDismiss={handlePromptDismiss}
      />
    </div>
  );
};

export default Home;