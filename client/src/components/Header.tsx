import { User, Settings as SettingsIcon, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import ClimbingTerminologyDialog from "./ClimbingTerminologyDialog";
import { useAuth } from "@/hooks/useAuth";
import MountainIcon from "./MountainIcon";

const Header = () => {
  const { user, isGuest, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleSignInClick = () => {
    localStorage.removeItem("isGuest");
    setLocation("/");
  };

  return (
    <header className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center z-20">
      <Link href="/">
        <div className="flex items-center space-x-3 cursor-pointer">
          <MountainIcon className="w-6 h-6 text-green-400" />
          <span className="text-xl font-bold text-green-400">Climbing Vision</span>
        </div>
      </Link>
      <div className="flex items-center space-x-2">
        {isGuest && (
          <Button 
            onClick={handleSignInClick}
            variant="outline" 
            size="sm"
            className="flex items-center gap-1 text-sm bg-green-500/10 text-green-400 hover:bg-green-500/20 border-green-500/30"
          >
            <LogIn className="h-4 w-4" />
            Sign in / Sign up to save progress
          </Button>
        )}
        <ClimbingTerminologyDialog />
        <Link href="/profile">
          <Button variant="ghost" size="icon" className="rounded-full bg-gray-800 hover:bg-gray-700">
            {user?.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt={user.name} 
                className="h-5 w-5 rounded-full"
              />
            ) : (
              <User className="h-5 w-5 text-gray-300" />
            )}
          </Button>
        </Link>
      </div>
    </header>
  );
};

export default Header;
