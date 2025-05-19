import { Menu, Bookmark, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center z-20">
      <div className="flex items-center space-x-2">
        <Menu className="h-6 w-6" />
        <h1 className="text-xl font-bold text-dark">ClimbVision</h1>
      </div>
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-[#F3F4F6]">
          <Bookmark className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-[#F3F4F6]">
          <User className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
};

export default Header;
