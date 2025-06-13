import { User, Settings as SettingsIcon, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import ClimbingTerminologyDialog from "./ClimbingTerminologyDialog";
import { useAuth } from "@/hooks/useAuth";

const Header = () => {
  const { isGuest, logout } = useAuth();

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700 p-4 flex justify-between items-center z-20">
      <Link href="/">
        <h1 className="text-xl font-bold text-primary cursor-pointer">Climb Vision</h1>
      </Link>
      <div className="flex items-center space-x-2">
        {isGuest && (
          <Button 
            onClick={() => {
              localStorage.removeItem("isGuest");
              logout();
            }}
            variant="outline" 
            size="sm"
            className="flex items-center gap-1 text-sm hover:bg-blue-100 border-blue-200 bg-[#24a86a] pl-[12px] pr-[12px] text-[#e7ebef]"
          >
            <LogIn className="h-4 w-4" />
            Sign in to save progress
          </Button>
        )}
        <ClimbingTerminologyDialog />
        <Link href="/profile">
          <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-700">
            <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </Button>
        </Link>
      </div>
    </header>
  );
};

export default Header;
