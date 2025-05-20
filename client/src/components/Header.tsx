import { Menu, Bookmark, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800 p-4 flex justify-between items-center z-20">
      <div className="flex items-center space-x-2">
        <Menu className="h-6 w-6 text-gray-700 dark:text-gray-300" />
        <h1 className="text-xl font-bold text-primary">ClimbVision</h1>
      </div>
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-800">
          <Bookmark className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-800">
          <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </Button>
      </div>
    </header>
  );
};

export default Header;
