import { User, Settings as SettingsIcon, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import ClimbingTerminologyDialog from "./ClimbingTerminologyDialog";
import { useAuth } from "@/hooks/useAuth";

const Header = () => {
  const { user, isGuest, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleSignInClick = () => {
    localStorage.removeItem("isGuest");
    setLocation("/");
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700 p-4 flex justify-between items-center z-20">
      <Link href="/">
        <h1 className="text-xl font-bold text-primary cursor-pointer">Climb Vision</h1>
      </Link>
      <div className="flex items-center space-x-2">
        {isGuest && (
          <Button 
            onClick={handleSignInClick}
            variant="outline" 
            size="sm"
            className="flex items-center gap-1 text-sm bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800"
          >
            <LogIn className="h-4 w-4" />
            Sign in / Sign up to save progress
          </Button>
        )}
        <ClimbingTerminologyDialog />
        <Link href="/profile">
          <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-700">
            {user?.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt={user.name} 
                className="h-5 w-5 rounded-full"
              />
            ) : (
              <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            )}
          </Button>
        </Link>
      </div>
    </header>
  );
};

export default Header;
