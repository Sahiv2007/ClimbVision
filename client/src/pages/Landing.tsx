import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { signInWithGoogle, firebaseEnabled } from "@/lib/firebase";
import { 
  Camera, 
  Target, 
  Brain, 
  Zap, 
  Users, 
  TrendingUp,
  Mail,
  Lock,
  User,
  X,
  Eye,
  EyeOff
} from "lucide-react";

const Landing = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Login form state
  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // Sign up form state
  const [signUpData, setSignUpData] = useState({ email: "", password: "", name: "", confirmPassword: "" });

  // Forgot password state
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [resetPasswordData, setResetPasswordData] = useState({ 
    token: "", 
    password: "", 
    confirmPassword: "" 
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      return await apiRequest("POST", "/api/auth/login", data);
    },
    onSuccess: (data: any) => {
      localStorage.setItem("authToken", data.token);
      localStorage.removeItem("isGuest");
      toast({
        title: "Welcome back!",
        description: "Successfully logged in to Climb Vision.",
      });
      setShowLogin(false);
      window.location.href = "/";
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    },
  });

  // Sign up mutation
  const signUpMutation = useMutation({
    mutationFn: async (data: { email: string; password: string; name: string }) => {
      return await apiRequest("POST", "/api/auth/register", data);
    },
    onSuccess: () => {
      toast({
        title: "Account Created!",
        description: "Please check your email to verify your account.",
      });
      setShowSignUp(false);
      setShowLogin(true);
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    },
  });

  // Forgot password mutation
  const forgotPasswordMutation = useMutation({
    mutationFn: async (email: string) => {
      return await apiRequest("POST", "/api/auth/forgot-password", { email });
    },
    onSuccess: () => {
      toast({
        title: "Reset Email Sent",
        description: "Check your email for password reset instructions.",
      });
      setShowForgotPassword(false);
      setShowResetPassword(true);
    },
    onError: (error: any) => {
      toast({
        title: "Reset Failed",
        description: error.message || "Failed to send reset email",
        variant: "destructive",
      });
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      return await apiRequest("POST", "/api/auth/reset-password", data);
    },
    onSuccess: () => {
      toast({
        title: "Password Reset!",
        description: "Your password has been successfully reset. Please log in.",
      });
      setShowResetPassword(false);
      setShowLogin(true);
      setResetPasswordData({ token: "", password: "", confirmPassword: "" });
    },
    onError: (error: any) => {
      toast({
        title: "Reset Failed",
        description: error.message || "Failed to reset password",
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate(loginData);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpData.email || !signUpData.password || !signUpData.name) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    if (signUpData.password !== signUpData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }
    if (signUpData.password.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    signUpMutation.mutate({
      email: signUpData.email,
      password: signUpData.password,
      name: signUpData.name,
    });
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotPasswordEmail) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }
    forgotPasswordMutation.mutate(forgotPasswordEmail);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordData.token || !resetPasswordData.password) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    if (resetPasswordData.password !== resetPasswordData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }
    if (resetPasswordData.password.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    resetPasswordMutation.mutate({
      token: resetPasswordData.token,
      password: resetPasswordData.password,
    });
  };

  const handleViewAsGuest = () => {
    localStorage.setItem("isGuest", "true");
    localStorage.removeItem("authToken");
    toast({
      title: "Exploring as Guest",
      description: "You can sign up anytime to save your progress!",
    });
    window.location.href = "/";
  };

  const handleGoogleAuth = async () => {
    try {
      const user = await signInWithGoogle();
      
      // Send Firebase user data to your backend for authentication
      const response = await apiRequest("POST", "/api/auth/firebase-login", {
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
        firebaseToken: await user.getIdToken()
      });

      // Store the token and redirect
      localStorage.setItem("authToken", response.token);
      localStorage.removeItem("isGuest");
      
      toast({
        title: "Welcome!",
        description: `Successfully logged in with Google as ${user.displayName}`,
      });
      
      // Close modals and redirect
      setShowLogin(false);
      setShowSignUp(false);
      window.location.href = "/";
    } catch (error: any) {
      console.error("Google sign-in error:", error);
      let errorMessage = "Failed to sign in with Google";
      
      if (error.code === "auth/unauthorized-domain") {
        errorMessage = "Please add your current domain to Firebase authorized domains in the Firebase Console under Authentication > Settings > Authorized domains";
      } else if (error.code === "auth/popup-closed-by-user") {
        errorMessage = "Sign-in cancelled";
      }
      
      toast({
        title: "Google Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative">
      {/* Mountain illustration in top left */}
      <div className="absolute top-0 left-0 p-6">
        <svg 
          width="120" 
          height="80" 
          viewBox="0 0 120 80" 
          className="opacity-80"
        >
          {/* Back mountain */}
          <path 
            d="M0 80 L30 25 L60 50 L90 20 L120 40 L120 80 Z" 
            fill="url(#mountainGradient1)" 
          />
          {/* Front mountain */}
          <path 
            d="M0 80 L25 35 L50 55 L75 30 L100 50 L100 80 Z" 
            fill="url(#mountainGradient2)" 
          />
          <defs>
            <linearGradient id="mountainGradient1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="mountainGradient2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      {/* Main Landing Content */}
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-screen">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
            Climb Vision
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-300 italic mb-6">
            "The summit is a mindset."
          </p>
          
          <p className="text-lg md:text-xl text-slate-400 mb-4 font-medium">
            AI-powered climbing analysis that transforms how you approach every route
          </p>
          
          <p className="text-slate-500 mb-12 max-w-2xl mx-auto">
            Upload photos, get instant route grades, and discover holds with cutting-edge computer vision
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button 
              onClick={() => setShowLogin(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-emerald-500/25"
            >
              Login
            </Button>
            
            <Button 
              onClick={() => setShowSignUp(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-emerald-500/25"
            >
              Sign Up
            </Button>
            
            <Button 
              onClick={handleViewAsGuest}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white px-6 py-3 text-sm rounded-lg transition-all duration-300"
            >
              View as Guest
            </Button>
          </div>

          {/* Powered by AI Section */}
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-emerald-400 mb-8">
              Powered by AI
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <Camera className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Photo-Based Route Grading</h3>
                <p className="text-slate-400 text-sm">Upload climbing wall photos for instant AI-powered route difficulty analysis</p>
              </div>
              
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <Target className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">AI Hold Detection</h3>
                <p className="text-slate-400 text-sm">Advanced computer vision identifies climbing holds and optimal hand placements</p>
              </div>
              
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <Brain className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Smart Difficulty Analysis</h3>
                <p className="text-slate-400 text-sm">Intelligent grading system using V-scale and YDS climbing standards</p>
              </div>
              
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <Zap className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Real-Time Feedback</h3>
                <p className="text-slate-400 text-sm">Instant climbing technique suggestions and movement optimization tips</p>
              </div>
              
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <Users className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Community Insights</h3>
                <p className="text-slate-400 text-sm">Share routes, rate climbs, and learn from the climbing community</p>
              </div>
              
              <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all duration-300">
                <TrendingUp className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Route Recommendations</h3>
                <p className="text-slate-400 text-sm">Personalized route suggestions based on your skill level and progress</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowLogin(false);
            }
          }}
        >
          <Card className="w-full max-w-md bg-slate-800 border-slate-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">Welcome Back</CardTitle>
              <CardDescription className="text-slate-400">Sign in to your Climb Vision account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setShowLogin(false)}
                variant="ghost" 
                size="icon"
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-300">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={loginData.email}
                      onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-300">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      className="pl-10 pr-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Signing In..." : "Sign In"}
                </Button>
              </form>

              {firebaseEnabled && (
                <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-600" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-800 px-2 text-slate-400">Or continue with</span>
                  </div>
                </div>

                <Button 
                  onClick={handleGoogleAuth}
                  variant="outline" 
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </Button>
                </>
              )}

              <div className="text-center space-y-2">
                <button
                  onClick={() => {
                    setShowLogin(false);
                    setShowForgotPassword(true);
                  }}
                  className="text-sm text-slate-400 hover:text-slate-300 block w-full"
                >
                  Forgot your password?
                </button>
                <button
                  onClick={() => {
                    setShowLogin(false);
                    setShowSignUp(true);
                  }}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  Don't have an account? Sign up
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowForgotPassword(false);
            }
          }}
        >
          <Card className="w-full max-w-md bg-slate-800 border-slate-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">Reset Password</CardTitle>
              <CardDescription className="text-slate-400">
                Enter your email address and we'll send you a reset code
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setShowForgotPassword(false)}
                variant="ghost" 
                size="icon"
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="forgot-email" className="text-slate-300">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="forgot-email"
                      type="email"
                      placeholder="your@email.com"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  disabled={forgotPasswordMutation.isPending}
                >
                  {forgotPasswordMutation.isPending ? "Sending..." : "Send Reset Code"}
                </Button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => {
                    setShowForgotPassword(false);
                    setShowLogin(true);
                  }}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  Back to Sign In
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPassword && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowResetPassword(false);
            }
          }}
        >
          <Card className="w-full max-w-md bg-slate-800 border-slate-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">Enter Reset Code</CardTitle>
              <CardDescription className="text-slate-400">
                Enter the code from your email and create a new password
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setShowResetPassword(false)}
                variant="ghost" 
                size="icon"
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-token" className="text-slate-300">Reset Code</Label>
                  <Input
                    id="reset-token"
                    type="text"
                    placeholder="Enter the code from your email"
                    value={resetPasswordData.token}
                    onChange={(e) => setResetPasswordData(prev => ({ ...prev, token: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-slate-300">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="••••••••"
                      value={resetPasswordData.password}
                      onChange={(e) => setResetPasswordData(prev => ({ ...prev, password: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-new-password" className="text-slate-300">Confirm New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="confirm-new-password"
                      type="password"
                      placeholder="••••••••"
                      value={resetPasswordData.confirmPassword}
                      onChange={(e) => setResetPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  disabled={resetPasswordMutation.isPending}
                >
                  {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
                </Button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => {
                    setShowResetPassword(false);
                    setShowForgotPassword(true);
                  }}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  Didn't receive code? Send again
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sign Up Modal */}
      {showSignUp && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowSignUp(false);
            }
          }}
        >
          <Card className="w-full max-w-md bg-slate-800 border-slate-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">Join Climb Vision</CardTitle>
              <CardDescription className="text-slate-400">Create your account to get started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setShowSignUp(false)}
                variant="ghost" 
                size="icon"
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>

              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your Name"
                      value={signUpData.name}
                      onChange={(e) => setSignUpData(prev => ({ ...prev, name: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-300">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-300">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={signUpData.password}
                      onChange={(e) => setSignUpData(prev => ({ ...prev, password: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-slate-300">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      value={signUpData.confirmPassword}
                      onChange={(e) => setSignUpData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  disabled={signUpMutation.isPending}
                >
                  {signUpMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>

              {firebaseEnabled && (
                <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-600" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-800 px-2 text-slate-400">Or continue with</span>
                  </div>
                </div>

                <Button 
                  onClick={handleGoogleAuth}
                  variant="outline" 
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </Button>
                </>
              )}

              <div className="text-center">
                <button
                  onClick={() => {
                    setShowSignUp(false);
                    setShowLogin(true);
                  }}
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  Already have an account? Sign in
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