import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { BookOpen, Search, ChevronDown, ChevronRight } from "lucide-react";

interface ClimbingTerm {
  term: string;
  definition: string;
  detailedDescription: string;
  imageUrl: string;
  category: "technique" | "equipment" | "grades" | "types" | "safety";
  difficulty: "beginner" | "intermediate" | "advanced";
}

const climbingTerms: ClimbingTerm[] = [
  // Technique Terms
  { 
    term: "Crimping", 
    definition: "Gripping small holds with fingertips bent at sharp angles", 
    detailedDescription: "Crimping is one of the most fundamental and important grip techniques in climbing. There are two main types: open crimp (safer, fingers slightly bent) and closed crimp (more powerful but higher injury risk, thumb locks over index finger). This technique allows climbers to grip tiny edges that would otherwise be impossible to hold. Proper crimping technique involves engaging the entire hand and forearm, maintaining good body position, and knowing when to transition to other grip types to prevent overuse injuries.",
    imageUrl: "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "beginner" 
  },
  { 
    term: "Mantling", 
    definition: "Pressing up and over a ledge using both hands to push down", 
    detailedDescription: "Mantling is like getting out of a swimming pool without using the ladder. It's a technique used to surmount a ledge or lip where you need to press down with your palms and push your body weight up and over. The key is to get your center of gravity over the ledge, then carefully transition from pulling up to pressing down. This move requires good core strength and balance, and is commonly used in bouldering and the final moves of many sport and trad routes.",
    imageUrl: "https://images.unsplash.com/photo-1551524164-687a55dd1126?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "beginner" 
  },
  { 
    term: "Stemming", 
    definition: "Using opposing pressure between two surfaces to climb", 
    detailedDescription: "Stemming involves using opposing pressure between two surfaces, typically in corners or chimneys. Climbers place their feet on opposite walls and use the friction and pressure to maintain position while moving their hands. This technique is essential for climbing corners, dihedrals, and chimneys. Good stemming requires flexibility, balance, and the ability to judge the right amount of pressure to maintain friction without slipping.",
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "intermediate" 
  },
  { 
    term: "Heel Hook", 
    definition: "Using the back of your heel to hook onto a hold for stability", 
    detailedDescription: "A heel hook involves placing the back of your heel on a hold and pulling down with your hamstring and calf muscles. This technique provides incredible stability and can take weight off your arms, allowing you to rest or reach for distant holds. Heel hooks are particularly useful on overhanging terrain and can completely change the difficulty of a sequence. The key is active engagement - you're not just resting your heel, but actively pulling down to create stability.",
    imageUrl: "https://images.unsplash.com/photo-1582041050737-fb1b20ab7b48?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "intermediate" 
  },
  { 
    term: "Toe Hook", 
    definition: "Using the top of your foot to hook under a hold", 
    detailedDescription: "Toe hooking involves placing the top of your foot (usually the area around your big toe) under a hold and pulling upward with your shin muscles. This technique is incredibly useful for maintaining body position on overhanging routes and can provide stability when reaching for holds. Unlike heel hooks, toe hooks pull upward and are often used to prevent your lower body from swinging away from the rock. They require good flexibility and strong shin muscles.",
    imageUrl: "https://images.unsplash.com/photo-1604431696980-c77c3a1f1350?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "intermediate" 
  },
  { 
    term: "Flagging", 
    definition: "Extending one leg out for balance without it bearing weight", 
    detailedDescription: "Flagging is a balance technique where you extend one leg out to the side or behind you to counterbalance your body position. The flagged leg doesn't bear any weight but acts like a tightrope walker's pole to maintain equilibrium. This technique is essential when holds are positioned in a way that would cause your body to swing or rotate. There are several types: outside flag (leg goes to the outside), inside flag (leg crosses between your body and the rock), and back flag (leg extends behind you).",
    imageUrl: "https://images.unsplash.com/photo-1601979379544-8f9bd494c09a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "intermediate" 
  },
  { 
    term: "Dynamo", 
    definition: "A dynamic move where both hands leave the rock simultaneously", 
    detailedDescription: "A dynamo (or dyno) is an explosive, dynamic movement where you generate upward momentum to reach a distant hold. Both hands leave the rock simultaneously, and you 'fly' to catch the target hold. This technique requires precise timing, explosive power, and commitment. Dynos are used when static movement isn't possible due to the distance between holds. The key elements are: good preparation position, explosive push with legs, coordinated arm movement, and confident commitment to the move.",
    imageUrl: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "advanced" 
  },
  { 
    term: "Gaston", 
    definition: "A sidepull hold where you push outward with your thumb down", 
    detailedDescription: "A Gaston is a type of hold where you grip with your thumb pointing down and push outward, as if opening heavy double doors. This technique engages your chest, shoulders, and back muscles differently than standard pulling motions. Gastons are often found on arete climbs and can be particularly strenuous as they fight against your body's natural tendency to swing away from the rock. The name comes from Gaston Rébuffat, a famous French mountaineer.",
    imageUrl: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "advanced" 
  },
  { 
    term: "Layback", 
    definition: "Climbing technique using opposing forces - hands pulling, feet pushing", 
    detailedDescription: "Laybacking involves using opposing forces where your hands pull on one side of a crack or edge while your feet push against the opposite surface. This creates a stable position that allows upward movement. Classic layback cracks require you to 'walk' your feet up while sliding your hands higher. This technique is physically demanding as it engages your entire body and can be quite pumping for your forearms. Good technique involves maintaining the right angle and moving efficiently to conserve energy.",
    imageUrl: "https://images.unsplash.com/photo-1609346830290-d82e7b57ca47?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "intermediate" 
  },
  { 
    term: "Deadpoint", 
    definition: "A controlled dynamic move where you reach at the peak of upward momentum", 
    detailedDescription: "A deadpoint is a controlled dynamic move where you time your reach to occur at the moment of zero velocity - the 'dead' point between upward and downward motion. Unlike a full dynamo, you maintain contact with at least one hand throughout the move. This technique allows you to reach holds that are just beyond static reach while maintaining more control than a full dynamic move. The key is generating just enough momentum to reach the hold while maintaining balance and control.",
    imageUrl: "https://images.unsplash.com/photo-1582041050737-fb1b20ab7b48?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "technique", 
    difficulty: "advanced" 
  },

  // Equipment Terms
  { 
    term: "Harness", 
    definition: "Safety equipment worn around waist and thighs for climbing", 
    detailedDescription: "A climbing harness is essential safety equipment that distributes force across your body during falls. Modern harnesses feature adjustable leg loops, gear loops for carrying equipment, and a belay loop rated for thousands of pounds of force. Comfort is crucial for long climbing sessions, so proper fit around the waist and thighs is important.",
    imageUrl: "https://images.unsplash.com/photo-1606150193011-1ff329ebc2db?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "equipment", 
    difficulty: "beginner" 
  },
  { 
    term: "Belay Device", 
    definition: "Mechanical device used to control the rope while belaying", 
    detailedDescription: "Belay devices create friction on the rope to control the speed of the rope during belaying and rappelling. Common types include tube devices, assisted-braking devices like GriGris, and figure-8 devices. Proper technique and attention are essential regardless of device type for climber safety.",
    imageUrl: "https://images.unsplash.com/photo-1635172256653-2c44a1ef5224?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "equipment", 
    difficulty: "beginner" 
  },
  { 
    term: "Quickdraw", 
    definition: "Two carabiners connected by sewn sling, used in sport climbing", 
    detailedDescription: "Quickdraws are the primary protection used in sport climbing. They consist of two carabiners connected by a sewn dogbone sling. One carabiner clips to the bolt, the other to the rope. The sling should be kept straight to prevent dangerous cross-loading of carabiners.",
    imageUrl: "https://images.unsplash.com/photo-1609772225943-f4ea8a61c1d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "equipment", 
    difficulty: "beginner" 
  },
  { 
    term: "Cam", 
    definition: "Spring-loaded camming device used for protection in cracks", 
    detailedDescription: "Cams are active protection devices with spring-loaded cam lobes that expand inside cracks. When loaded, the cams bite deeper into the rock. They're essential for trad climbing and work best in parallel-sided cracks. Proper sizing and placement technique are crucial for safety.",
    imageUrl: "https://images.unsplash.com/photo-1604431696980-c77c3a1f1350?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "equipment", 
    difficulty: "intermediate" 
  },

  // Grading Terms
  { term: "V-Scale", definition: "Bouldering difficulty scale from V0 (easiest) to V17+", detailedDescription: "The V-Scale rates bouldering problems from V0 (beginner) to V17+ (world-class). Each grade represents a significant difficulty increase.", imageUrl: "https://images.unsplash.com/photo-1634486693465-97ae5b97722d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "grades", difficulty: "beginner" },
  { term: "YDS", definition: "Yosemite Decimal System for rating rope climbing difficulty", detailedDescription: "YDS rates climbing from 5.0 to 5.15+. The system becomes more precise at higher grades with letter subdivisions (a, b, c, d).", imageUrl: "https://images.unsplash.com/photo-1635172256653-2c44a1ef5224?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "grades", difficulty: "beginner" },
  { term: "Bouldering", definition: "Climbing short, challenging routes without ropes, using crash pads", detailedDescription: "Bouldering focuses on short, powerful sequences typically under 20 feet high. Problems emphasize strength, technique, and problem-solving skills.", imageUrl: "https://images.unsplash.com/photo-1551524164-687a55dd1126?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "types", difficulty: "beginner" },
  { term: "Sport Climbing", definition: "Climbing with permanent bolts for protection", detailedDescription: "Sport climbing uses pre-placed bolts for protection, allowing climbers to focus on movement rather than gear placement. Routes are typically well-protected.", imageUrl: "https://images.unsplash.com/photo-1609772225943-f4ea8a61c1d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "types", difficulty: "beginner" },
  { term: "Trad Climbing", definition: "Traditional climbing placing removable protection in cracks", detailedDescription: "Traditional climbing involves placing removable protection in natural rock features. It requires skills in gear placement, route finding, and risk assessment.", imageUrl: "https://images.unsplash.com/photo-1604431696980-c77c3a1f1350?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "types", difficulty: "intermediate" },
  { term: "Belaying", definition: "Managing the rope to catch a falling climber", detailedDescription: "Belaying is the fundamental safety skill in climbing. The belayer manages the rope to catch falls and lower the climber safely.", imageUrl: "https://images.unsplash.com/photo-1635172256653-2c44a1ef5224?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600", category: "safety", difficulty: "beginner" }
];

const ClimbingTerminologyDialog = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [expandedTerms, setExpandedTerms] = useState<Set<string>>(new Set());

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

  const toggleTermExpansion = (termName: string) => {
    const newExpanded = new Set(expandedTerms);
    if (newExpanded.has(termName)) {
      newExpanded.delete(termName);
    } else {
      newExpanded.add(termName);
    }
    setExpandedTerms(newExpanded);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <BookOpen className="h-4 w-4" />
          Climbing Terms
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col fixed z-[99999]" style={{ zIndex: 99999 }}>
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
          <div className="flex-1 pr-4 max-h-[60vh] overflow-y-scroll scroll-smooth">
            <div className="space-y-3 pb-4">
              {filteredTerms.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No terms found matching your search criteria.
                </div>
              ) : (
                filteredTerms.map((term) => (
                  <Collapsible key={term.term} open={expandedTerms.has(term.term)} onOpenChange={() => toggleTermExpansion(term.term)}>
                    <div className="border rounded-lg overflow-hidden">
                      <CollapsibleTrigger className="w-full p-4 hover:bg-gray-800 hover:text-white transition-colors text-left">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{term.term}</h3>
                            {expandedTerms.has(term.term) ? (
                              <ChevronDown className="h-4 w-4 text-gray-500" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-gray-500" />
                            )}
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Badge className={getCategoryColor(term.category)} variant="secondary">
                              {term.category}
                            </Badge>
                            <Badge className={getDifficultyColor(term.difficulty)} variant="secondary">
                              {term.difficulty}
                            </Badge>
                          </div>
                        </div>
                        <p className="leading-relaxed mt-2 text-[#a2a8b4]">{term.definition}</p>
                      </CollapsibleTrigger>
                      {term.detailedDescription && (
                        <CollapsibleContent className="border-t bg-gray-50">
                          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                            <img 
                              src={term.imageUrl} 
                              alt={term.term} 
                              className="w-full h-48 object-cover rounded-lg"
                            />
                            <div className="space-y-2">
                              <h4 className="font-medium text-gray-900">Detailed Description</h4>
                              <p className="text-gray-700 leading-relaxed">{term.detailedDescription}</p>
                            </div>
                          </div>
                        </CollapsibleContent>
                      )}
                    </div>
                  </Collapsible>
                ))
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClimbingTerminologyDialog;