import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { signInWithGoogle } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { 
  Camera, 
  Target, 
  Brain, 
  Zap, 
  Users, 
  TrendingUp,
  X
} from "lucide-react";

const Landing = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setGuestMode } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      toast({
        title: "Welcome!",
        description: "Successfully signed in with Google.",
      });
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Sign In Failed",
        description: error.message || "Failed to sign in with Google",
        variant: "destructive",
      });
    }
  };

  const handleViewAsGuest = () => {
    setGuestMode();
    toast({
      title: "Exploring as Guest",
      description: "You can sign up anytime to save your progress!",
    });
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Main Landing Content */}
      <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
            Climb Vision
          </h1>
          
          <p className="text-lg md:text-xl text-slate-300 italic mb-4">
            "The summit is a mindset."
          </p>
          
          <p className="text-md md:text-lg text-slate-400 mb-3 font-medium">
            AI-powered climbing analysis that transforms how you approach every route
          </p>
          
          <p className="text-slate-500 mb-8 max-w-2xl mx-auto text-sm">
            Upload photos, get instant route grades, and discover holds with cutting-edge computer vision
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10">
            <Button 
              onClick={() => setShowLogin(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 text-md font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-emerald-500/25"
            >
              Sign In
            </Button>
            
            <Button 
              onClick={handleViewAsGuest}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white px-6 py-2 text-sm rounded-lg transition-all duration-300"
            >
              View as Guest
            </Button>
          </div>

          {/* Powered by AI Section */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-emerald-400 mb-8">
              Powered by AI
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {/* Feature Cards */}
              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <Camera className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">Photo-based route grading</h3>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <Target className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">AI hold detection</h3>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <Brain className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">Smart difficulty analysis</h3>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <Zap className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">Real-time feedback</h3>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <Users className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">Community insights</h3>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <div className="bg-slate-800/50 p-3 rounded-full mb-3">
                  <TrendingUp className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">Route recommendations</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-slate-800 border-slate-700">
            <CardHeader className="relative">
              <Button
                onClick={() => setShowLogin(false)}
                variant="ghost"
                size="sm"
                className="absolute right-2 top-2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </Button>
              <CardTitle className="text-2xl text-center text-white">Welcome Back</CardTitle>
              <CardDescription className="text-center text-slate-400">
                Sign in to your Climb Vision account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={handleGoogleSignIn}
                className="w-full bg-white hover:bg-gray-100 text-gray-900 border border-gray-300"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </Button>

              <div className="text-center">
                <button
                  onClick={handleViewAsGuest}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  Continue as Guest
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Landing;