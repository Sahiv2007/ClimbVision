import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Save, User, MapPin, Compass, Building, TrendingUp, Target, Calendar, Clock, Award, Mountain, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import type { ClimbingSession, UserStats, ClimbingGoal } from "@shared/schema";

interface UserProfileData {
  firstName: string;
  lastName: string;
  nickname: string;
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
  firstName: "",
  lastName: "",
  nickname: "",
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
  const { user, isAuthenticated } = useAuth();
  const [profileData, setProfileData] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [hasChanges, setHasChanges] = useState(false);
  const [newSession, setNewSession] = useState({
    routeName: "",
    difficulty: "",
    routeType: "Boulder",
    location: "",
    completed: true,
    attempts: 1,
    notes: "",
    duration: 60
  });
  const [newGoal, setNewGoal] = useState({
    description: "",
    goalType: "Grade",
    targetGrade: "",
    targetCount: 0,
    deadline: ""
  });

  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Load user profile data from database
  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/user/profile'],
    enabled: isAuthenticated && !!user,
  });

  // Load user climbing sessions
  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<ClimbingSession[]>({
    queryKey: ['/api/sessions'],
    enabled: isAuthenticated && !!user,
  });

  // Load user stats
  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['/api/stats'],
    enabled: isAuthenticated && !!user,
  });

  // Load user goals
  const { data: goals = [], isLoading: goalsLoading } = useQuery<ClimbingGoal[]>({
    queryKey: ['/api/goals'],
    enabled: isAuthenticated && !!user,
  });

  // Update profile data when user profile loads
  useEffect(() => {
    if (userProfile && isAuthenticated) {
      setProfileData({
        firstName: (userProfile as any).firstName || "",
        lastName: (userProfile as any).lastName || "",
        nickname: (userProfile as any).nickname || "",
        location: (userProfile as any).location || "",
        city: (userProfile as any).city || "",
        address: (userProfile as any).address || "",
        latitude: (userProfile as any).latitude || "",
        longitude: (userProfile as any).longitude || "",
        preferredGym: (userProfile as any).preferredGym || "",
        experience: (userProfile as any).experience || "Beginner",
        favoriteClimbingType: (userProfile as any).favoriteClimbingType || "Bouldering"
      });
    } else if (!isAuthenticated) {
      // Reset to default for guests
      setProfileData(DEFAULT_PROFILE);
    }
  }, [userProfile, isAuthenticated]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: UserProfileData) => {
      return await apiRequest("PATCH", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
      setHasChanges(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  // Add session mutation
  const addSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      return await apiRequest("POST", "/api/sessions", sessionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      setNewSession({
        routeName: "",
        difficulty: "",
        routeType: "Boulder",
        location: "",
        completed: true,
        attempts: 1,
        notes: "",
        duration: 60
      });
      toast({
        title: "Session Added",
        description: "Your climbing session has been recorded.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Session",
        description: error.message || "Failed to add climbing session",
        variant: "destructive",
      });
    },
  });

  // Add goal mutation
  const addGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      return await apiRequest("POST", "/api/goals", goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
      setNewGoal({
        description: "",
        goalType: "Grade",
        targetGrade: "",
        targetCount: 0,
        deadline: ""
      });
      toast({
        title: "Goal Added",
        description: "Your climbing goal has been set.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Goal",
        description: error.message || "Failed to add climbing goal",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: keyof UserProfileData, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSaveProfile = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to save your profile.",
        variant: "destructive",
      });
      return;
    }
    updateProfileMutation.mutate(profileData);
  };

  const handleAddSession = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to track climbing sessions.",
        variant: "destructive",
      });
      return;
    }
    
    if (!newSession.routeName || !newSession.difficulty) {
      toast({
        title: "Missing Information",
        description: "Please fill in route name and difficulty.",
        variant: "destructive",
      });
      return;
    }
    
    addSessionMutation.mutate({
      ...newSession,
      sessionDate: new Date().toISOString(),
    });
  };

  const handleAddGoal = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to set climbing goals.",
        variant: "destructive",
      });
      return;
    }
    
    if (!newGoal.description) {
      toast({
        title: "Missing Information",
        description: "Please enter a goal description.",
        variant: "destructive",
      });
      return;
    }
    
    addGoalMutation.mutate({
      ...newGoal,
      targetCount: newGoal.targetCount || null,
      targetGrade: newGoal.targetGrade || null,
      deadline: newGoal.deadline ? new Date(newGoal.deadline) : null,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("isGuest");
    sessionStorage.removeItem("profilePromptDismissed");
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    setLocation("/");
  };

  const isGuest = !isAuthenticated || localStorage.getItem("isGuest") === "true";

  if (profileLoading) {
    return (
      <div className="main-content p-4 pb-20">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="main-content p-4 pb-20">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <User className="w-8 h-8 text-primary" />
            {isGuest ? "Guest Profile" : "Your Profile"}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {isGuest 
              ? "Sign in to save your climbing progress and preferences" 
              : "Manage your climbing profile and track your progress"
            }
          </p>
        </div>
        {!isGuest && (
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        )}
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="sessions" className="flex items-center gap-2">
            <Mountain className="h-4 w-4" />
            Sessions
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Stats
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Goals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
              <CardDescription>
                {isGuest 
                  ? "Profile data for guests is not saved. Sign in to persist your information."
                  : "Update your personal details and climbing preferences"
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={profileData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter your first name"
                    disabled={isGuest}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={profileData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter your last name"
                    disabled={isGuest}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nickname">Nickname</Label>
                  <Input
                    id="nickname"
                    value={profileData.nickname}
                    onChange={(e) => handleInputChange('nickname', e.target.value)}
                    placeholder="What should we call you?"
                    disabled={isGuest}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience Level</Label>
                  <select
                    id="experience"
                    value={profileData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    className="w-full p-2 border rounded-md"
                    disabled={isGuest}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="favoriteClimbingType">Preferred Climbing Type</Label>
                  <select
                    id="favoriteClimbingType"
                    value={profileData.favoriteClimbingType}
                    onChange={(e) => handleInputChange('favoriteClimbingType', e.target.value)}
                    className="w-full p-2 border rounded-md"
                    disabled={isGuest}
                  >
                    <option value="Bouldering">Bouldering</option>
                    <option value="Sport">Sport Climbing</option>
                    <option value="Trad">Traditional Climbing</option>
                    <option value="Multi-pitch">Multi-pitch</option>
                    <option value="Indoor">Indoor Climbing</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferredGym">Preferred Gym</Label>
                  <Input
                    id="preferredGym"
                    value={profileData.preferredGym}
                    onChange={(e) => handleInputChange('preferredGym', e.target.value)}
                    placeholder="Your local climbing gym"
                    disabled={isGuest}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={profileData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Your city"
                    disabled={isGuest}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">ZIP/Postal Code</Label>
                  <Input
                    id="location"
                    value={profileData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Your ZIP or postal code"
                    disabled={isGuest}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={profileData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Your full address"
                  disabled={isGuest}
                />
              </div>
              {!isGuest && (
                <Button 
                  onClick={handleSaveProfile}
                  disabled={!hasChanges || updateProfileMutation.isPending}
                  className="w-full md:w-auto"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          {isGuest ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Mountain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">Track Your Sessions</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Sign in to record and track your climbing sessions
                </p>
                <Button onClick={() => setLocation("/")}>
                  Sign In to Continue
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Add New Session</CardTitle>
                  <CardDescription>
                    Record your latest climbing session
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Route name"
                      value={newSession.routeName}
                      onChange={(e) => setNewSession(prev => ({ ...prev, routeName: e.target.value }))}
                    />
                    <Input
                      placeholder="Difficulty (e.g., V3, 5.10a)"
                      value={newSession.difficulty}
                      onChange={(e) => setNewSession(prev => ({ ...prev, difficulty: e.target.value }))}
                    />
                    <select
                      value={newSession.routeType}
                      onChange={(e) => setNewSession(prev => ({ ...prev, routeType: e.target.value }))}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="Boulder">Boulder</option>
                      <option value="Sport">Sport</option>
                      <option value="Trad">Trad</option>
                      <option value="Multi-pitch">Multi-pitch</option>
                    </select>
                    <Input
                      placeholder="Location"
                      value={newSession.location}
                      onChange={(e) => setNewSession(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <textarea
                    placeholder="Notes about your session..."
                    value={newSession.notes}
                    onChange={(e) => setNewSession(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full p-2 border rounded-md"
                    rows={3}
                  />
                  <Button 
                    onClick={handleAddSession}
                    disabled={addSessionMutation.isPending}
                    className="w-full"
                  >
                    {addSessionMutation.isPending ? "Adding..." : "Add Session"}
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {sessions.map((session) => (
                  <Card key={session.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{session.routeName}</h3>
                        <Badge variant="outline">{session.difficulty}</Badge>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">
                        {session.routeType} • {session.location}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(session.sessionDate).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          {isGuest ? (
            <Card>
              <CardContent className="p-8 text-center">
                <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">View Your Progress</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Sign in to see detailed climbing statistics and progress
                </p>
                <Button onClick={() => setLocation("/")}>
                  Sign In to Continue
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Total Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalSessions || 0}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Hardest Grade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.highestGrade || "N/A"}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Total Routes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalRoutes || 0}</div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          {isGuest ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">Set Your Goals</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Sign in to create and track your climbing goals
                </p>
                <Button onClick={() => setLocation("/")}>
                  Sign In to Continue
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Add New Goal</CardTitle>
                  <CardDescription>
                    Set a new climbing goal to work towards
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Goal description (e.g., Send my first V5)"
                    value={newGoal.description}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select
                      value={newGoal.goalType}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, goalType: e.target.value }))}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="Grade">Grade Goal</option>
                      <option value="Quantity">Quantity Goal</option>
                      <option value="Technique">Technique Goal</option>
                    </select>
                    <Input
                      placeholder="Target grade (if applicable)"
                      value={newGoal.targetGrade}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, targetGrade: e.target.value }))}
                    />
                    <Input
                      type="date"
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
                    />
                  </div>
                  <Button 
                    onClick={handleAddGoal}
                    disabled={addGoalMutation.isPending}
                    className="w-full"
                  >
                    {addGoalMutation.isPending ? "Adding..." : "Add Goal"}
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {goals.map((goal) => (
                  <Card key={goal.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{goal.description}</h3>
                        <Badge variant={goal.completed ? "default" : "outline"}>
                          {goal.completed ? "Completed" : "In Progress"}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {goal.goalType} Goal
                        {goal.targetGrade && ` • Target: ${goal.targetGrade}`}
                        {goal.deadline && ` • Due: ${new Date(goal.deadline).toLocaleDateString()}`}
                      </p>
                      {goal.currentProgress > 0 && (
                        <div className="mt-2">
                          <Progress value={goal.currentProgress} className="h-2" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfile;