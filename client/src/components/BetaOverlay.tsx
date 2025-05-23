import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";
import { BetaMove } from "@/types/types";
import { ClimbingHold } from "@shared/schema";
import ClimbingTooltip from "./ClimbingTooltip";

interface BetaOverlayProps {
  image: string;
  holds: ClimbingHold[];
  betaSequence: BetaMove[];
  containerWidth: number;
  containerHeight: number;
  visible: boolean;
  onClose: () => void;
}

const BetaOverlay = ({
  image,
  holds,
  betaSequence,
  containerWidth,
  containerHeight,
  visible,
  onClose
}: BetaOverlayProps) => {
  const [currentMove, setCurrentMove] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showHolds, setShowHolds] = useState(true);

  // Auto-advance moves when playing
  useEffect(() => {
    if (!isPlaying || !betaSequence.length) return;

    const timer = setTimeout(() => {
      if (currentMove < betaSequence.length - 1) {
        setCurrentMove(prev => prev + 1);
      } else {
        setIsPlaying(false); // Stop at the end
      }
    }, 3000); // 3 seconds per move

    return () => clearTimeout(timer);
  }, [currentMove, isPlaying, betaSequence.length]);

  if (!visible || !betaSequence.length) return null;

  const currentBetaMove = betaSequence[currentMove];
  const activeHolds = currentBetaMove?.handPositions || [];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "text-green-500";
      case "moderate": return "text-yellow-500";
      case "hard": return "text-orange-500";
      case "crux": return "text-red-500";
      default: return "text-gray-500";
    }
  };

  const getHoldColor = (hold: ClimbingHold, isActive: boolean) => {
    if (isActive) return "rgb(59, 130, 246)"; // Blue for active hands
    switch (hold.type) {
      case "start": return "rgb(34, 197, 94)"; // Green
      case "finish": return "rgb(239, 68, 68)"; // Red
      case "crux": return "rgb(245, 158, 11)"; // Amber
      default: return "rgb(156, 163, 175)"; // Gray
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="relative bg-white dark:bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Beta Suggestions</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHolds(!showHolds)}
              >
                {showHolds ? "Hide" : "Show"} Holds
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col lg:flex-row h-[calc(90vh-8rem)]">
          {/* Image with overlay */}
          <div className="flex-1 relative bg-gray-100 dark:bg-gray-800">
            <img
              src={image}
              alt="Climbing route"
              className="w-full h-full object-contain"
              style={{ maxWidth: containerWidth, maxHeight: containerHeight }}
            />
            
            {/* Animated holds overlay */}
            {showHolds && (
              <div className="absolute inset-0">
                {holds.map((hold) => {
                  const isActive = activeHolds.includes(hold.id);
                  return (
                    <div
                      key={hold.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-in-out"
                      style={{
                        left: `${hold.x}%`,
                        top: `${hold.y}%`,
                        transform: `translate(-50%, -50%) scale(${isActive ? 1.3 : 1})`,
                      }}
                    >
                      {/* Hold circle */}
                      <div
                        className={`w-8 h-8 rounded-full border-4 transition-all duration-500 ${
                          isActive ? 'border-blue-500 bg-blue-500/30 animate-pulse' : 'border-white bg-white/20'
                        }`}
                        style={{
                          backgroundColor: isActive ? 'rgba(59, 130, 246, 0.3)' : getHoldColor(hold, false) + '40',
                          borderColor: isActive ? 'rgb(59, 130, 246)' : getHoldColor(hold, false),
                        }}
                      />
                      
                      {/* Hold number */}
                      <div
                        className={`absolute inset-0 flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                          isActive ? 'text-blue-600 scale-110' : 'text-white'
                        }`}
                      >
                        {hold.id}
                      </div>

                      {/* Active hold indicator */}
                      {isActive && (
                        <div className="absolute -inset-4 rounded-full border-2 border-blue-400 animate-ping opacity-75" />
                      )}
                    </div>
                  );
                })}

                {/* Movement path animation */}
                {currentMove > 0 && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    <defs>
                      <marker
                        id="arrowhead"
                        markerWidth="10"
                        markerHeight="7"
                        refX="10"
                        refY="3.5"
                        orient="auto"
                      >
                        <polygon
                          points="0 0, 10 3.5, 0 7"
                          fill="rgb(59, 130, 246)"
                        />
                      </marker>
                    </defs>
                    {activeHolds.map((holdId, index) => {
                      if (index === 0) return null;
                      const prevHold = holds.find(h => h.id === activeHolds[index - 1]);
                      const currentHold = holds.find(h => h.id === holdId);
                      if (!prevHold || !currentHold) return null;

                      return (
                        <path
                          key={`path-${index}`}
                          d={`M ${prevHold.x}% ${prevHold.y}% Q ${(prevHold.x + currentHold.x) / 2}% ${(prevHold.y + currentHold.y) / 2 - 5}% ${currentHold.x}% ${currentHold.y}%`}
                          stroke="rgb(59, 130, 246)"
                          strokeWidth="3"
                          fill="none"
                          markerEnd="url(#arrowhead)"
                          className="animate-pulse"
                        />
                      );
                    })}
                  </svg>
                )}
              </div>
            )}
          </div>

          {/* Beta instructions panel */}
          <div className="w-full lg:w-96 bg-gray-50 dark:bg-gray-800 flex flex-col">
            {/* Current move info */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">
                  Move {currentMove + 1} of {betaSequence.length}
                </span>
                <span className={`text-sm font-medium ${getDifficultyColor(currentBetaMove.difficulty)}`}>
                  {currentBetaMove.difficulty.toUpperCase()}
                </span>
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {currentBetaMove.technique.toLowerCase().includes('heel hook') ? (
                  <>
                    <ClimbingTooltip term="heel hook" className="text-blue-600 dark:text-blue-400">
                      Heel Hook
                    </ClimbingTooltip> Technique
                  </>
                ) : currentBetaMove.technique.toLowerCase().includes('dyno') ? (
                  <>
                    <ClimbingTooltip term="dyno" className="text-blue-600 dark:text-blue-400">
                      Dynamic
                    </ClimbingTooltip> Movement
                  </>
                ) : currentBetaMove.technique.toLowerCase().includes('mantle') ? (
                  <>
                    <ClimbingTooltip term="mantle" className="text-blue-600 dark:text-blue-400">
                      Mantle
                    </ClimbingTooltip> Technique
                  </>
                ) : (
                  currentBetaMove.technique
                )}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">{currentBetaMove.description}</p>
            </div>

            {/* Hand positions */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h4 className="font-medium mb-2">Hand Positions</h4>
              <div className="flex gap-2">
                {currentBetaMove.handPositions.map((holdId, index) => (
                  <div key={holdId} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm">Hold {holdId}</span>
                    {index === 0 && <span className="text-xs text-gray-500">(L)</span>}
                    {index === 1 && <span className="text-xs text-gray-500">(R)</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Foot positions */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h4 className="font-medium mb-2">Foot Positions</h4>
              <div className="space-y-1">
                {currentBetaMove.footPositions.map((position, index) => (
                  <div key={index} className="text-sm text-gray-600 dark:text-gray-300">
                    • {position}
                  </div>
                ))}
              </div>
            </div>

            {/* Pro tip */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20">
              <h4 className="font-medium mb-1 text-blue-700 dark:text-blue-300">💡 Pro Tip</h4>
              <p className="text-sm text-blue-600 dark:text-blue-200">{currentBetaMove.tip}</p>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Controls */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentMove(0)}
                  disabled={currentMove === 0}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentMove(Math.max(0, currentMove - 1))}
                  disabled={currentMove === 0}
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-2"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlaying ? "Pause" : "Play"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentMove(Math.min(betaSequence.length - 1, currentMove + 1))}
                  disabled={currentMove === betaSequence.length - 1}
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentMove + 1) / betaSequence.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BetaOverlay;