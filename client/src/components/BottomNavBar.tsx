import { Link } from "wouter";
import { Home, Camera, Image, MapPin, MessageCircle } from "lucide-react";

interface BottomNavBarProps {
  currentPath: string;
}

const BottomNavBar = ({ currentPath }: BottomNavBarProps) => {
  return (
    <nav className="bg-white dark:bg-gray-900 border-t dark:border-gray-800 shadow-md py-2 px-6 flex justify-between z-20">
      <Link href="/">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Home className="h-6 w-6" />
          <span className="text-xs mt-1">Home</span>
        </div>
      </Link>
      <Link href="/camera">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/camera" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Camera className="h-6 w-6" />
          <span className="text-xs mt-1">Camera</span>
        </div>
      </Link>
      <Link href="/library">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/library" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <Image className="h-6 w-6" />
          <span className="text-xs mt-1">Library</span>
        </div>
      </Link>
      <Link href="/routes">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/routes" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <MapPin className="h-6 w-6" />
          <span className="text-xs mt-1">Routes</span>
        </div>
      </Link>
      <Link href="/qa">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/qa" ? "text-primary" : "text-gray-400 dark:text-gray-500"}`}>
          <MessageCircle className="h-6 w-6" />
          <span className="text-xs mt-1">Q&A</span>
        </div>
      </Link>
    </nav>
  );
};

export default BottomNavBar;
