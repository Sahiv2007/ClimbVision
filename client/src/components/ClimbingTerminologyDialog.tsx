import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Search } from "lucide-react";

interface ClimbingTerm {
  term: string;
  definition: string;
  category: "technique" | "equipment" | "grades" | "types" | "safety";
  difficulty: "beginner" | "intermediate" | "advanced";
}

const climbingTerms: ClimbingTerm[] = [
  // Technique Terms
  { term: "Crimping", definition: "Gripping small holds with fingertips bent at sharp angles", category: "technique", difficulty: "beginner" },
  { term: "Mantling", definition: "Pressing up and over a ledge using both hands to push down", category: "technique", difficulty: "beginner" },
  { term: "Stemming", definition: "Using opposing pressure between two surfaces to climb", category: "technique", difficulty: "intermediate" },
  { term: "Heel Hook", definition: "Using the back of your heel to hook onto a hold for stability", category: "technique", difficulty: "intermediate" },
  { term: "Toe Hook", definition: "Using the top of your foot to hook under a hold", category: "technique", difficulty: "intermediate" },
  { term: "Flagging", definition: "Extending one leg out for balance without it bearing weight", category: "technique", difficulty: "intermediate" },
  { term: "Dynamo", definition: "A dynamic move where both hands leave the rock simultaneously", category: "technique", difficulty: "advanced" },
  { term: "Gaston", definition: "A sidepull hold where you push outward with your thumb down", category: "technique", difficulty: "advanced" },
  { term: "Layback", definition: "Climbing technique using opposing forces - hands pulling, feet pushing", category: "technique", difficulty: "intermediate" },
  { term: "Deadpoint", definition: "A controlled dynamic move where you reach at the peak of upward momentum", category: "technique", difficulty: "advanced" },

  // Equipment Terms
  { term: "Harness", definition: "Safety equipment worn around waist and thighs for climbing", category: "equipment", difficulty: "beginner" },
  { term: "Belay Device", definition: "Mechanical device used to control the rope while belaying", category: "equipment", difficulty: "beginner" },
  { term: "Quickdraw", definition: "Two carabiners connected by sewn sling, used in sport climbing", category: "equipment", difficulty: "beginner" },
  { term: "Cam", definition: "Spring-loaded camming device used for protection in cracks", category: "equipment", difficulty: "intermediate" },
  { term: "Nut", definition: "Passive protection device wedged into rock constrictions", category: "equipment", difficulty: "intermediate" },
  { term: "Chalk Bag", definition: "Small pouch containing chalk to improve grip", category: "equipment", difficulty: "beginner" },
  { term: "Crash Pad", definition: "Portable foam mat used for protection in bouldering", category: "equipment", difficulty: "beginner" },
  { term: "Grigri", definition: "Assisted-braking belay device with cam mechanism", category: "equipment", difficulty: "intermediate" },

  // Grading Terms
  { term: "V-Scale", definition: "Bouldering difficulty scale from V0 (easiest) to V17+", category: "grades", difficulty: "beginner" },
  { term: "YDS", definition: "Yosemite Decimal System for rating rope climbing difficulty", category: "grades", difficulty: "beginner" },
  { term: "French Scale", definition: "European grading system using numbers and letters (6a, 7b+)", category: "grades", difficulty: "intermediate" },
  { term: "5.10", definition: "YDS grade indicating intermediate difficulty requiring good technique", category: "grades", difficulty: "intermediate" },
  { term: "5.12", definition: "Advanced YDS grade requiring excellent technique and strength", category: "grades", difficulty: "advanced" },

  // Climbing Types
  { term: "Bouldering", definition: "Climbing short, challenging routes without ropes, using crash pads", category: "types", difficulty: "beginner" },
  { term: "Sport Climbing", definition: "Climbing with permanent bolts for protection", category: "types", difficulty: "beginner" },
  { term: "Trad Climbing", definition: "Traditional climbing placing removable protection in cracks", category: "types", difficulty: "intermediate" },
  { term: "Multi-pitch", definition: "Long routes requiring multiple rope lengths to complete", category: "types", difficulty: "advanced" },
  { term: "Free Climbing", definition: "Climbing using only hands and feet, rope only for safety", category: "types", difficulty: "beginner" },
  { term: "Aid Climbing", definition: "Climbing using gear for upward progress, not just protection", category: "types", difficulty: "advanced" },

  // Safety Terms
  { term: "Belaying", definition: "Managing the rope to catch a falling climber", category: "safety", difficulty: "beginner" },
  { term: "Anchor", definition: "Secure point or system for attaching climbing ropes", category: "safety", difficulty: "beginner" },
  { term: "Fall Factor", definition: "Ratio of fall distance to rope length, measuring fall severity", category: "safety", difficulty: "advanced" },
  { term: "Bomber", definition: "Extremely solid and secure piece of protection", category: "safety", difficulty: "intermediate" },
  { term: "Whipper", definition: "A long, dynamic fall in climbing", category: "safety", difficulty: "intermediate" },
  { term: "Rappel", definition: "Controlled descent using rope and friction device", category: "safety", difficulty: "intermediate" }
];

const ClimbingTerminologyDialog = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);

  const categories = ["technique", "equipment", "grades", "types", "safety"];
  const difficulties = ["beginner", "intermediate", "advanced"];

  const filteredTerms = climbingTerms.filter(term => {
    const matchesSearch = term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         term.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || term.category === selectedCategory;
    const matchesDifficulty = !selectedDifficulty || term.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const getCategoryColor = (category: string) => {
    const colors = {
      technique: "bg-blue-100 text-blue-800",
      equipment: "bg-green-100 text-green-800",
      grades: "bg-purple-100 text-purple-800",
      types: "bg-orange-100 text-orange-800",
      safety: "bg-red-100 text-red-800"
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      beginner: "bg-emerald-100 text-emerald-800",
      intermediate: "bg-yellow-100 text-yellow-800",
      advanced: "bg-red-100 text-red-800"
    };
    return colors[difficulty as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <BookOpen className="h-4 w-4" />
          Climbing Terms
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Climbing Terminology Guide
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 flex-1 overflow-hidden">
          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search climbing terms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <div className="flex gap-1">
                <span className="text-sm font-medium text-gray-700">Category:</span>
                <Button
                  variant={!selectedCategory ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className="h-6 px-2 text-xs"
                >
                  All
                </Button>
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className="h-6 px-2 text-xs capitalize"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <div className="flex gap-1">
                <span className="text-sm font-medium text-gray-700">Level:</span>
                <Button
                  variant={!selectedDifficulty ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedDifficulty(null)}
                  className="h-6 px-2 text-xs"
                >
                  All
                </Button>
                {difficulties.map(difficulty => (
                  <Button
                    key={difficulty}
                    variant={selectedDifficulty === difficulty ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedDifficulty(difficulty)}
                    className="h-6 px-2 text-xs capitalize"
                  >
                    {difficulty}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Terms List */}
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {filteredTerms.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No terms found matching your search criteria.
                </div>
              ) : (
                filteredTerms.map((term) => (
                  <div key={term.term} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-lg">{term.term}</h3>
                      <div className="flex gap-2 flex-shrink-0">
                        <Badge className={getCategoryColor(term.category)} variant="secondary">
                          {term.category}
                        </Badge>
                        <Badge className={getDifficultyColor(term.difficulty)} variant="secondary">
                          {term.difficulty}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{term.definition}</p>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClimbingTerminologyDialog;