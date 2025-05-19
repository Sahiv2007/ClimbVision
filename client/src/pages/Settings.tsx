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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const Settings = () => {
  return (
    <div className="p-4 pb-20 space-y-4">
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
            <Button variant="ghost" className="text-gray-500">Edit</Button>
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
            <Switch id="notifications" />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-200 rounded-full p-2">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-500">Switch between light and dark themes</p>
              </div>
            </div>
            <Switch id="darkmode" />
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
            <Switch id="offline" />
          </div>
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
            <Button variant="ghost" className="text-gray-500">Open</Button>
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
            <Button variant="ghost" className="text-gray-500">View</Button>
          </div>
        </CardContent>
      </Card>
      
      <Button variant="outline" className="w-full text-red-500 mt-6">
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
};

export default Settings;
