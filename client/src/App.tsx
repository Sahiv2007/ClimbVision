import { Switch, Route, useLocation } from "wouter";
import CameraView from "@/pages/CameraView";
import Library from "@/pages/Library";
import Routes from "@/pages/Routes";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";
import Header from "@/components/Header";
import BottomNavBar from "@/components/BottomNavBar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";

function App() {
  const [location] = useLocation();
  
  // Initialize dark mode from localStorage
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem("darkMode");
      return saved ? saved === "true" : false;
    } catch (error) {
      return false;
    }
  });

  // Function to toggle dark mode
  const toggleDarkMode = (value: boolean) => {
    setDarkMode(value);
    localStorage.setItem("darkMode", value.toString());
  };

  // Apply dark mode class to document when it changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <TooltipProvider>
      <div className={`h-screen flex flex-col ${darkMode ? 'dark' : ''}`}>
        <Header />
        <main className="flex-1 relative overflow-hidden bg-background text-foreground transition-colors duration-200">
          <Switch>
            <Route path="/">
              {() => <CameraView darkMode={darkMode} />}
            </Route>
            <Route path="/library">
              {() => <Library darkMode={darkMode} />}
            </Route>
            <Route path="/routes">
              {() => <Routes darkMode={darkMode} />}
            </Route>
            <Route path="/settings">
              {() => <Settings darkMode={darkMode} toggleDarkMode={toggleDarkMode} />}
            </Route>
            <Route>
              {() => <NotFound darkMode={darkMode} />}
            </Route>
          </Switch>
        </main>
        <BottomNavBar currentPath={location} darkMode={darkMode} />
      </div>
    </TooltipProvider>
  );
}

export default App;
