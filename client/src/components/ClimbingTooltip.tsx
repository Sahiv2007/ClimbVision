import { useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ClimbingTerm {
  term: string;
  definition: string;
  example?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
}

const climbingTerms: Record<string, ClimbingTerm> = {
  "crux": {
    term: "Crux",
    definition: "The most difficult section of a climbing route. This is typically where climbers are most likely to fall or struggle.",
    example: "The crux of this V4 problem is the dynamic move to the small crimps.",
    difficulty: "beginner"
  },
  "crimp": {
    term: "Crimp",
    definition: "A small edge hold that requires gripping with just the fingertips. Crimps demand finger strength and precise technique.",
    example: "Use open-hand grip on crimps to avoid injury and maintain endurance.",
    difficulty: "beginner"
  },
  "jug": {
    term: "Jug",
    definition: "A large, positive hold that's easy to grip - like a jug handle. These are rest positions where you can shake out and recover.",
    example: "Take advantage of jugs to rest and plan your next sequence.",
    difficulty: "beginner"
  },
  "heel hook": {
    term: "Heel Hook",
    definition: "Using the back of your heel to hook onto a hold or feature, allowing you to pull with your leg and reduce strain on your arms.",
    example: "A good heel hook can make an overhanging section feel much easier.",
    difficulty: "intermediate"
  },
  "flag": {
    term: "Flag",
    definition: "Extending one leg out for balance without placing weight on it. This counterbalances your body during dynamic moves.",
    example: "Flag your right leg while reaching for the next hold to maintain stability.",
    difficulty: "intermediate"
  },
  "dyno": {
    term: "Dyno",
    definition: "A dynamic movement where you jump or lunge to reach the next hold, often leaving all contact points momentarily.",
    example: "The route requires a big dyno from the crimps to the finishing jug.",
    difficulty: "intermediate"
  },
  "smear": {
    term: "Smear",
    definition: "Placing your foot on a smooth surface without a distinct foothold, relying on friction between your shoe and the rock/wall.",
    example: "Smear your left foot on the smooth wall while making the reach.",
    difficulty: "beginner"
  },
  "mantle": {
    term: "Mantle",
    definition: "A technique where you press down on a hold or ledge and push yourself up onto it, like getting out of a swimming pool.",
    example: "The finish requires mantling onto the top ledge.",
    difficulty: "intermediate"
  },
  "gaston": {
    term: "Gaston",
    definition: "Gripping a hold with your thumb pointing down and pushing outward, as if opening elevator doors.",
    example: "Use a gaston grip on the side-pull to maintain balance during the traverse.",
    difficulty: "advanced"
  },
  "undercling": {
    term: "Undercling",
    definition: "Gripping the underside of a hold and pulling upward, often used when holds are angled downward.",
    example: "The undercling allows you to rock over and reach the next positive hold.",
    difficulty: "intermediate"
  },
  "beta": {
    term: "Beta",
    definition: "Information about how to climb a route, including specific moves, techniques, and sequences. Can be given or discovered.",
    example: "The beta for this problem involves a heel hook on move three.",
    difficulty: "beginner"
  },
  "pump": {
    term: "Pump",
    definition: "The burning sensation in your forearms when they become engorged with blood during sustained climbing. Signals you need rest.",
    example: "I got too pumped on the overhang and had to take a break.",
    difficulty: "beginner"
  },
  "campus": {
    term: "Campus",
    definition: "Climbing using only your hands without using your feet, requiring significant upper body strength.",
    example: "The problem can be campused if you have the finger strength.",
    difficulty: "advanced"
  },
  "traverse": {
    term: "Traverse",
    definition: "Moving horizontally across the wall rather than climbing straight up. Often used to access different route starts.",
    example: "Follow the traverse left before heading up to the finish holds.",
    difficulty: "beginner"
  },
  "redpoint": {
    term: "Redpoint",
    definition: "Successfully climbing a route from bottom to top without falling, after having practiced it previously.",
    example: "After three attempts, I finally redpointed the V6 boulder problem.",
    difficulty: "intermediate"
  }
};

interface ClimbingTooltipProps {
  term: string;
  children: React.ReactNode;
  className?: string;
}

const ClimbingTooltip = ({ term, children, className = "" }: ClimbingTooltipProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const climbingTerm = climbingTerms[term.toLowerCase()];
  
  if (!climbingTerm) {
    return <span className={className}>{children}</span>;
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "border-green-400 bg-green-50 dark:bg-green-900/20";
      case "intermediate": return "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20";
      case "advanced": return "border-red-400 bg-red-50 dark:bg-red-900/20";
      default: return "border-blue-400 bg-blue-50 dark:bg-blue-900/20";
    }
  };

  return (
    <div className="relative inline-block">
      <span
        className={`${className} cursor-help border-b border-dotted border-blue-400 hover:border-blue-600 transition-colors`}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        {children}
        <HelpCircle className="inline-block w-3 h-3 ml-1 opacity-60" />
      </span>

      {isOpen && (
        <div 
          className={`absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-80 max-w-sm p-4 rounded-lg border-2 shadow-lg ${getDifficultyColor(climbingTerm.difficulty || "beginner")}`}
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          {/* Close button for mobile */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-1 right-1 h-6 w-6 p-0 md:hidden"
            onClick={() => setIsOpen(false)}
          >
            <X className="h-3 w-3" />
          </Button>

          <div className="space-y-2">
            {/* Term header */}
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-lg">{climbingTerm.term}</h4>
              <span className={`text-xs px-2 py-1 rounded-full ${
                climbingTerm.difficulty === "beginner" ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200" :
                climbingTerm.difficulty === "intermediate" ? "bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200" :
                "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
              }`}>
                {climbingTerm.difficulty}
              </span>
            </div>

            {/* Definition */}
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {climbingTerm.definition}
            </p>

            {/* Example */}
            {climbingTerm.example && (
              <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-xs text-gray-600 dark:text-gray-400 italic">
                  <strong>Example:</strong> "{climbingTerm.example}"
                </p>
              </div>
            )}

            {/* Arrow pointing to the term */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-current opacity-60"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClimbingTooltip;