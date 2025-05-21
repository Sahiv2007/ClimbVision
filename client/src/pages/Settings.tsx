import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Bell, 
  Moon, 
  Sun, 
  User, 
  Database, 
  HelpCircle, 
  FileText,
  LogOut
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";

// Helper function to save settings to localStorage
const saveSettings = (key: string, value: boolean) => {
  try {
    localStorage.setItem(key, value.toString());
  } catch (error) {
    console.error("Error saving to localStorage:", error);
  }
};

// Helper function to load settings from localStorage
const loadSetting = (key: string, defaultValue: boolean): boolean => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? saved === "true" : defaultValue;
  } catch (error) {
    console.error("Error loading from localStorage:", error);
    return defaultValue;
  }
};

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState(() => loadSetting("notifications", true));
  const [offlineMode, setOfflineMode] = useState(() => loadSetting("offlineMode", false));
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  
  // Ensure theme is only accessed client-side to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleEditProfile = () => {
    toast({
      title: "Edit Profile",
      description: "Profile editing will be available in the next update.",
    });
  };

  const handleHelpCenter = () => {
    toast({
      title: "Help Center",
      description: "Help center resources will be available soon.",
    });
  };

  const handleTermsView = () => {
    toast({
      title: "Terms & Privacy",
      description: "Terms and privacy policy documents will be available soon.",
    });
  };

  const handleSignOut = () => {
    toast({
      title: "Sign Out",
      description: "You have been signed out of your account.",
    });
  };

  // Update handlers to save settings
  const handleNotificationsChange = (checked: boolean) => {
    setNotifications(checked);
    saveSettings("notifications", checked);
    toast({
      title: checked ? "Notifications Enabled" : "Notifications Disabled",
      description: checked ? "You will receive app notifications" : "You won't receive app notifications",
    });
  };

  const handleThemeChange = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
    toast({
      title: checked ? "Dark Mode Activated" : "Light Mode Activated",
      description: checked ? "Switched to dark theme" : "Switched to light theme",
    });
  };
  
  const handleOfflineModeChange = (checked: boolean) => {
    setOfflineMode(checked);
    saveSettings("offlineMode", checked);
    toast({
      title: checked ? "Offline Mode Enabled" : "Offline Mode Disabled",
      description: checked ? "Routes will be saved for offline use" : "Offline storage disabled",
    });
  };

  return (
    <div className="main-content p-4 pb-20 space-y-4">
      <h2 className="text-2xl font-bold mb-4">Settings</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
          <CardDescription>Manage your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Account</p>
                <p className="text-sm text-gray-500">Update your profile details</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="text-gray-500"
              onClick={handleEditProfile}
            >
              Edit
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>App Settings</CardTitle>
          <CardDescription>Customize your app experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Notifications</p>
                <p className="text-sm text-gray-500">Get alerts about new features</p>
              </div>
            </div>
            <Switch 
              id="notifications" 
              checked={notifications}
              onCheckedChange={handleNotificationsChange}
            />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 dark:bg-gray-700 rounded-full p-2">
                {mounted && theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </div>
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
              </div>
            </div>
            <Switch 
              id="darkmode" 
              checked={mounted && theme === 'dark'}
              onCheckedChange={handleThemeChange}
            />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Offline Mode</p>
                <p className="text-sm text-gray-500">Save routes for offline analysis</p>
              </div>
            </div>
            <Switch 
              id="offline" 
              checked={offlineMode}
              onCheckedChange={handleOfflineModeChange}
            />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>API Settings</CardTitle>
          <CardDescription>Configure external services</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="openai-key">OpenAI API Key</Label>
            <Input 
              id="openai-key"
              type="password"
              placeholder="Enter your OpenAI API Key"
              className="font-mono text-sm"
              defaultValue="••••••••••••••••••••••••••••••••"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Required for climbing route analysis. You can get an API key from
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="text-primary hover:underline ml-1">
                OpenAI
              </a>
            </p>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => 
            toast({
              title: "API Key Settings",
              description: "Please add your OpenAI API key in the environment settings."
            })
          }>
            Update API Key
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Support</CardTitle>
          <CardDescription>Get help and learn more</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Help Center</p>
                <p className="text-sm text-gray-500">Get support and FAQs</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="text-gray-500"
              onClick={handleHelpCenter}
            >
              Open
            </Button>
          </div>
          
          <Separator className="my-2" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Terms & Privacy</p>
                <p className="text-sm text-gray-500">Read our policies</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="text-gray-500"
              onClick={handleTermsView}
            >
              View
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Button 
        variant="outline" 
        className="w-full text-red-500 mt-6"
        onClick={handleSignOut}
      >
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
};

export default Settings;
