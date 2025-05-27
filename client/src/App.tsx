import { Switch, Route, useLocation } from "wouter";
import CameraView from "@/pages/CameraView";
import Library from "@/pages/Library";
import Routes from "@/pages/Routes";
import RouteDetail from "@/pages/RouteDetail";
import Settings from "@/pages/Settings";
import UserProfile from "@/pages/UserProfile";
import Home from "@/pages/Home";
import QA from "@/pages/QA";
import NotFound from "@/pages/not-found";
import Header from "@/components/Header";
import BottomNavBar from "@/components/BottomNavBar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

function App() {
  const [location] = useLocation();

  return (
    <TooltipProvider>
      <div className="h-screen flex flex-col">
        <Header />
        <main className="flex-1 relative overflow-hidden bg-background text-foreground transition-colors duration-200">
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
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
