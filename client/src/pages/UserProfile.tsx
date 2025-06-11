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
  const { user, logout, isGuest } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged Out",
        description: "Successfully logged out of your account.",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Logout Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Queries for climbing history data (using userId 1 for demo)
  const { data: sessions = [] } = useQuery<ClimbingSession[]>({
    queryKey: ["/api/sessions", 1],
  });

  const { data: stats } = useQuery<UserStats | null>({
    queryKey: ["/api/stats", 1],
  });

  const { data: goals = [] } = useQuery<ClimbingGoal[]>({
    queryKey: ["/api/goals", 1],
  });

  // Mutations
  const createSessionMutation = useMutation({
    mutationFn: (sessionData: any) => apiRequest("POST", "/api/sessions", sessionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions", 1] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats", 1] });
      queryClient.refetchQueries({ queryKey: ["/api/sessions", 1] });
      queryClient.refetchQueries({ queryKey: ["/api/stats", 1] });
      const { dismiss } = toast({ title: "Session Added", description: "Your climbing session has been recorded!" });
      setTimeout(() => dismiss(), 10000);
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
    },
    onError: (error) => {
      console.error("Session creation error:", error);
      const { dismiss } = toast({ title: "Error", description: "Failed to add session", variant: "destructive" });
      setTimeout(() => dismiss(), 15000);
    },
  });

  const createGoalMutation = useMutation({
    mutationFn: (goalData: any) => apiRequest("POST", "/api/goals", goalData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", 1] });
      queryClient.refetchQueries({ queryKey: ["/api/goals", 1] });
      const { dismiss } = toast({ title: "Goal Created", description: "Your climbing goal has been set!" });
      setTimeout(() => dismiss(), 10000);
      setNewGoal({
        description: "",
        goalType: "Grade",
        targetGrade: "",
        targetCount: 0,
        deadline: ""
      });
    },
    onError: (error: any) => {
      console.error("Goal creation error:", error);
      toast({ 
        title: "Error Creating Goal", 
        description: "There was a problem creating your goal. Please try again.",
        variant: "destructive"
      });
    }
  });
  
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
  
  const handleAddSession = () => {
    const sessionData = {
      userId: 1, // Demo user ID
      routeName: newSession.routeName,
      difficulty: newSession.difficulty,
      routeType: newSession.routeType,
      location: newSession.location || null,
      completed: newSession.completed,
      attempts: newSession.attempts,
      notes: newSession.notes || null,
      duration: newSession.duration || null,
      routeId: null,
      sessionDate: new Date().toISOString()
    };
    createSessionMutation.mutate(sessionData);
  };

  const handleAddGoal = () => {
    console.log("🚨 Button clicked - Creating goal");
    const goalData = {
      userId: 1, // Demo user ID
      description: newGoal.description,
      goalType: newGoal.goalType,
      targetGrade: newGoal.targetGrade || null,
      targetCount: newGoal.targetCount || null,
      completed: false,
      currentProgress: 0,
      deadline: newGoal.deadline || null
    };
    console.log("Creating goal with data:", goalData);
    createGoalMutation.mutate(goalData);
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "N/A";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="main-content p-4 pb-20">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">My Profile</h2>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button onClick={saveProfile} className="flex items-center gap-2">
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          )}
          {!isGuest && (
            <Button 
              variant="outline" 
              onClick={handleLogout} 
              className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          {/* Firebase User Information Display */}
          {user && !isGuest && (
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>
                  Your Firebase authentication details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  {user.profileImageUrl && (
                    <img 
                      src={user.profileImageUrl} 
                      alt={user.name} 
                      className="w-16 h-16 rounded-full"
                    />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold">{user.name}</h3>
                    <p className="text-gray-600">{user.email}</p>
                    <Badge variant={user.emailVerified ? "default" : "secondary"}>
                      {user.emailVerified ? "Email Verified" : "Email Not Verified"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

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
                value={user && !isGuest ? user.name : profileData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="hover:border-primary/50 focus:border-primary"
                placeholder="Enter your name"
                disabled={Boolean(user && !user.isGuest)}
              />
              <User className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            {user && !isGuest && (
              <p className="text-sm text-gray-500">Name is managed by your Google account</p>
            )}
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
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Add Climbing Session
              </CardTitle>
              <CardDescription>
                Record your climbing sessions to track progress
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="routeName">Route Name</Label>
                  <Input
                    id="routeName"
                    value={newSession.routeName}
                    onChange={(e) => setNewSession(prev => ({ ...prev, routeName: e.target.value }))}
                    placeholder="Devil's Lake V3"
                  />
                </div>
                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Input
                    id="difficulty"
                    value={newSession.difficulty}
                    onChange={(e) => setNewSession(prev => ({ ...prev, difficulty: e.target.value }))}
                    placeholder="V3, 5.10a"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="routeType">Route Type</Label>
                  <select
                    id="routeType"
                    value={newSession.routeType}
                    onChange={(e) => setNewSession(prev => ({ ...prev, routeType: e.target.value }))}
                    className="w-full p-2 rounded-md border"
                  >
                    <option value="Boulder">Boulder</option>
                    <option value="Top Rope">Top Rope</option>
                    <option value="Lead">Lead</option>
                    <option value="Trad">Trad</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={newSession.location}
                    onChange={(e) => setNewSession(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Adventure Rock Milwaukee"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="attempts">Attempts</Label>
                  <Input
                    id="attempts"
                    type="number"
                    value={newSession.attempts}
                    onChange={(e) => setNewSession(prev => ({ ...prev, attempts: parseInt(e.target.value) || 1 }))}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={newSession.duration}
                    onChange={(e) => setNewSession(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                    min="1"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="completed"
                    checked={newSession.completed}
                    onChange={(e) => setNewSession(prev => ({ ...prev, completed: e.target.checked }))}
                  />
                  <Label htmlFor="completed">Completed</Label>
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={newSession.notes}
                  onChange={(e) => setNewSession(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Great holds, challenging crux..."
                />
              </div>
              <Button 
                onClick={handleAddSession}
                disabled={createSessionMutation.isPending || !newSession.routeName}
                className="w-full"
              >
                {createSessionMutation.isPending ? "Adding..." : "Add Session"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No climbing sessions recorded yet. Add your first session above!
                </p>
              ) : (
                <div className="space-y-3">
                  {sessions.slice(0, 10).map((session) => (
                    <div key={session.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{session.routeName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {session.difficulty} • {session.routeType}
                          </p>
                          {session.location && (
                            <p className="text-sm text-muted-foreground">{session.location}</p>
                          )}
                        </div>
                        <Badge variant={session.completed ? "default" : "secondary"}>
                          {session.completed ? "Completed" : "Attempted"}
                        </Badge>
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        {formatDate(session.sessionDate)} • {session.attempts} attempts • {formatDuration(session.duration)}
                      </div>
                      {session.notes && (
                        <p className="mt-2 text-sm">{session.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Total Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.totalSessions || 0}</div>
                <p className="text-muted-foreground">Climbing sessions completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mountain className="h-5 w-5" />
                  Routes Climbed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.totalRoutes || 0}</div>
                <p className="text-muted-foreground">Successful route completions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Total Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatDuration(stats?.totalClimbingTime || 0)}</div>
                <p className="text-muted-foreground">Time spent climbing</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Highest Grade
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.highestGrade || "N/A"}</div>
                <p className="text-muted-foreground">Personal best difficulty</p>
              </CardContent>
            </Card>
          </div>

          {stats?.favoriteRouteType && (
            <Card>
              <CardHeader>
                <CardTitle>Climbing Preferences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Favorite Route Type:</span>
                    <Badge>{stats.favoriteRouteType}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Current Streak:</span>
                    <span>{stats.currentStreak} sessions</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Longest Streak:</span>
                    <span>{stats.longestStreak} sessions</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Set New Goal
              </CardTitle>
              <CardDescription>
                Create climbing goals to track your progress
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="goalDescription">Goal Description</Label>
                <Input
                  id="goalDescription"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Complete my first V4 boulder problem"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="goalType">Goal Type</Label>
                  <select
                    id="goalType"
                    value={newGoal.goalType}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, goalType: e.target.value }))}
                    className="w-full p-2 rounded-md border"
                  >
                    <option value="Grade">Grade Progression</option>
                    <option value="Volume">Volume Goal</option>
                    <option value="Technique">Technique Focus</option>
                    <option value="Competition">Competition</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="deadline">Deadline (optional)</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
                  />
                </div>
              </div>
              {newGoal.goalType === "Grade" && (
                <div>
                  <Label htmlFor="targetGrade">Target Grade</Label>
                  <Input
                    id="targetGrade"
                    value={newGoal.targetGrade}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, targetGrade: e.target.value }))}
                    placeholder="V4, 5.11a"
                  />
                </div>
              )}
              {newGoal.goalType === "Volume" && (
                <div>
                  <Label htmlFor="targetCount">Target Count</Label>
                  <Input
                    id="targetCount"
                    type="number"
                    value={newGoal.targetCount}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, targetCount: parseInt(e.target.value) || 0 }))}
                    placeholder="50 routes"
                    min="1"
                  />
                </div>
              )}
              <Button 
                onClick={handleAddGoal}
                disabled={createGoalMutation.isPending || !newGoal.description}
                className="w-full"
              >
                {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Goals</CardTitle>
            </CardHeader>
            <CardContent>
              {goals.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No goals set yet. Create your first climbing goal above!
                </p>
              ) : (
                <div className="space-y-4">
                  {goals.map((goal) => (
                    <div key={goal.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold">{goal.description}</h4>
                          <p className="text-sm text-muted-foreground">
                            {goal.goalType} Goal
                            {goal.deadline && ` • Due ${formatDate(goal.deadline)}`}
                          </p>
                          {goal.targetCount && (
                            <div className="mt-2">
                              <div className="flex justify-between text-sm mb-1">
                                <span>Progress</span>
                                <span>{goal.currentProgress} / {goal.targetCount}</span>
                              </div>
                              <Progress 
                                value={(goal.currentProgress / goal.targetCount) * 100} 
                                className="h-2"
                              />
                            </div>
                          )}
                        </div>
                        <Badge variant={goal.completed ? "default" : "secondary"}>
                          {goal.completed ? "Completed" : "In Progress"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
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