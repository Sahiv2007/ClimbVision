import { Link } from "wouter";
import { Target, Image, MapPin, Bot } from "lucide-react";

interface BottomNavBarProps {
  currentPath: string;
}

const BottomNavBar = ({ currentPath }: BottomNavBarProps) => {
  return (
    <nav className="bg-white dark:bg-gray-900 border-t dark:border-gray-800 shadow-md py-2 px-6 flex justify-between z-20">
      <Link href="/">
        <div className={`flex flex-col items-center justify-center w-20 ${currentPath === "/" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Target className="h-6 w-6" />
          <span className="text-xs mt-1">Analyze Route</span>
        </div>
      </Link>
      <Link href="/library">
        <div className={`flex flex-col items-center justify-center w-20 ${currentPath === "/library" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Image className="h-6 w-6" />
          <span className="text-xs mt-1">My Routes</span>
        </div>
      </Link>
      <Link href="/routes">
        <div className={`flex flex-col items-center justify-center w-20 ${currentPath === "/routes" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <MapPin className="h-6 w-6" />
          <span className="text-xs mt-1">Find Routes</span>
        </div>
      </Link>
      <Link href="/qa">
        <div className={`flex flex-col items-center justify-center w-20 ${currentPath === "/qa" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Bot className="h-6 w-6" />
          <span className="text-xs mt-1">ClimbBot</span>
        </div>
      </Link>
    </nav>
  );
};

export default BottomNavBar;
