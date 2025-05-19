import { Link } from "wouter";
import { Camera, Image, MapPin, Settings } from "lucide-react";

interface BottomNavBarProps {
  currentPath: string;
}

const BottomNavBar = ({ currentPath }: BottomNavBarProps) => {
  return (
    <nav className="bg-white shadow-md py-2 px-6 flex justify-between z-20">
      <Link href="/">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Camera className="h-6 w-6" />
          <span className="text-xs mt-1">Camera</span>
        </div>
      </Link>
      <Link href="/library">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/library" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Image className="h-6 w-6" />
          <span className="text-xs mt-1">Library</span>
        </div>
      </Link>
      <Link href="/routes">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/routes" ? "text-[#10B981]" : "text-gray-400"}`}>
          <MapPin className="h-6 w-6" />
          <span className="text-xs mt-1">Routes</span>
        </div>
      </Link>
      <Link href="/settings">
        <div className={`flex flex-col items-center justify-center w-16 ${currentPath === "/settings" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Settings className="h-6 w-6" />
          <span className="text-xs mt-1">Settings</span>
        </div>
      </Link>
    </nav>
  );
};

export default BottomNavBar;
