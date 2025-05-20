import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const Header = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700 p-4 flex justify-between items-center z-20">
      <div className="flex items-center">
        <h1 className="text-xl font-bold text-primary">ClimbVision</h1>
      </div>
      <div className="flex items-center">
        <Link href="/settings">
          <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-700">
            <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </Button>
        </Link>
      </div>
    </header>
  );
};

export default Header;
