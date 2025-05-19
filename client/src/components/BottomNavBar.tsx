import { Link } from "wouter";
import { Camera, Image, MapPin, Settings } from "lucide-react";

interface BottomNavBarProps {
  currentPath: string;
}

const BottomNavBar = ({ currentPath }: BottomNavBarProps) => {
  return (
    <nav className="bg-white shadow-md py-2 px-6 flex justify-between z-20">
      <Link href="/">
        <a className={`flex flex-col items-center justify-center w-16 ${currentPath === "/" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Camera className="h-6 w-6" />
          <span className="text-xs mt-1">Camera</span>
        </a>
      </Link>
      <Link href="/library">
        <a className={`flex flex-col items-center justify-center w-16 ${currentPath === "/library" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Image className="h-6 w-6" />
          <span className="text-xs mt-1">Library</span>
        </a>
      </Link>
      <Link href="/routes">
        <a className={`flex flex-col items-center justify-center w-16 ${currentPath === "/routes" ? "text-[#10B981]" : "text-gray-400"}`}>
          <MapPin className="h-6 w-6" />
          <span className="text-xs mt-1">Routes</span>
        </a>
      </Link>
      <Link href="/settings">
        <a className={`flex flex-col items-center justify-center w-16 ${currentPath === "/settings" ? "text-[#10B981]" : "text-gray-400"}`}>
          <Settings className="h-6 w-6" />
          <span className="text-xs mt-1">Settings</span>
        </a>
      </Link>
    </nav>
  );
};

export default BottomNavBar;
