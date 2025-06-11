import { Switch, Route, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import CameraView from "@/pages/CameraView";
import Library from "@/pages/Library";
import Routes from "@/pages/Routes";
import RouteDetail from "@/pages/RouteDetail";
import Settings from "@/pages/Settings";
import UserProfile from "@/pages/UserProfile";
import Home from "@/pages/Home";
import QA from "@/pages/QA";
import Landing from "@/pages/Landing";
import NotFound from "@/pages/not-found";
import Header from "@/components/Header";
import BottomNavBar from "@/components/BottomNavBar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { useAuth } from "@/hooks/useAuth";

function App() {
  const [location] = useLocation();
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent location={location} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AppContent({ location }: { location: string }) {
  const { isAuthenticated, isLoading, isGuest } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-white">Loading Climb Vision...</p>
        </div>
      </div>
    );
  }

  // Show landing page if not authenticated and not a guest
  if (!isAuthenticated && !isGuest) {
    return <Landing />;
  }

  // Show main app for authenticated users or guests
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-black via-purple-900 to-black">
      <Header />
      <main className="flex-1 relative overflow-hidden text-white transition-colors duration-200">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/camera" component={CameraView} />
          <Route path="/library" component={Library} />
          <Route path="/routes" component={Routes} />
          <Route path="/route-detail" component={RouteDetail} />
          <Route path="/qa" component={QA} />
          <Route path="/settings" component={Settings} />
          <Route path="/profile" component={UserProfile} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <BottomNavBar currentPath={location} />
    </div>
  );
}

export default App;
