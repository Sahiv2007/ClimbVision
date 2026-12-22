import { Check, X, Heart, Eye, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCallback, useState } from "react";
import { RouteAnalysis } from "@/types/types";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BetaOverlay from "./BetaOverlay";
import ClimbingTooltip from "./ClimbingTooltip";

interface RouteAnalysisSheetProps {
  analysis: RouteAnalysis | null;
  image: string | null;
  onClose: () => void;
  visible: boolean;
}

const RouteAnalysisSheet = ({ 
  analysis, 
  image, 
  onClose,
  visible 
}: RouteAnalysisSheetProps) => {
  const [routeName, setRouteName] = useState("Analyzed Route");
  const [isSaved, setIsSaved] = useState(false);
  const [showBetaOverlay, setShowBetaOverlay] = useState(false);
  const { toast } = useToast();
  
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!analysis || !image) return null;
      
      return apiRequest("POST", "/api/routes", {
        name: routeName,
        image,
        ...analysis,
        createdAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      setIsSaved(true);
      toast({
        title: "Route saved!",
        description: "You can find it in your library",
      });
      
      // Close the sheet after a short delay
      setTimeout(() => {
        onClose();
        setIsSaved(false);
      }, 1500);
    },
    onError: (error) => {
      toast({
        title: "Failed to save route",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const saveRoute = useCallback(() => {
    saveMutation.mutate();
  }, [saveMutation]);

  if (!analysis) return null;

  const holdCount = analysis.holds.length;
  
  return (
    <>
      {/* Backdrop for closing the sheet when clicking outside */}
      {visible && (
        <div 
          className="fixed inset-0 bg-black/20 dark:bg-black/40 z-30"
          onClick={onClose}
        />
      )}
      <div 
        className={`fixed inset-x-0 bottom-0 bg-white dark:bg-gray-800 bottom-sheet transition-transform duration-300 transform ${
          visible ? 'translate-y-0' : 'translate-y-full'
        } z-40 max-h-[75%] overflow-y-auto rounded-t-xl shadow-lg`}
      >
        <div 
          className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mt-3 mb-2 cursor-pointer"
          onClick={onClose}
        ></div>
        
        <div className="p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Route Analysis</h2>
            <div className="flex items-center space-x-2">
              <Button 
                onClick={saveRoute} 
                variant="ghost"
                disabled={saveMutation.isPending || isSaved}
                className={`font-medium ${isSaved ? 'text-success' : 'text-primary'}`}
              >
                {isSaved ? "Saved" : "Save Route"}
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="rounded-full h-8 w-8" 
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          <div className="flex space-x-3 pb-3 border-b border-gray-200 dark:border-gray-700">
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Est. difficulty
                {analysis.gradeConfidence && (
                  <span className="ml-1 text-xs" data-testid="grade-confidence">({analysis.gradeConfidence} confidence)</span>
                )}
              </p>
              <p className="text-xl font-bold">{analysis.difficulty}</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">Type</p>
              <p className="text-xl font-bold">{analysis.routeType}</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">Holds</p>
              <p className="text-xl font-bold">{holdCount}</p>
            </div>
          </div>
          
          {(analysis.routeDescription || (analysis.warnings && analysis.warnings.length > 0)) && (
            <div
              className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
              data-testid="analysis-notes"
            >
              {analysis.routeDescription && (
                <p className="mb-1">
                  <span className="font-semibold">Analyzed:</span> {analysis.routeDescription}. If that isn't your route, retake the photo closer to it.
                </p>
              )}
              {analysis.warnings && analysis.warnings.length > 0 && (
                <ul className="space-y-1">
                  {analysis.warnings.map((w, i) => (
                    <li key={i} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Crux Section */}
          <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
            <h3 className="font-semibold text-lg mb-2">
              <ClimbingTooltip term="crux">Crux</ClimbingTooltip> Section
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-3">{analysis.cruxDescription}</p>
            <div className="pill bg-error/10 text-error dark:bg-error/20">High Difficulty</div>
          </div>
          
          {/* Technique Suggestions */}
          <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
            <h3 className="font-semibold text-lg mb-2">Suggested Techniques</h3>
            <ul className="space-y-2">
              {analysis.techniques.map((technique, index) => {
                // Smart detection of climbing terms in technique descriptions
                const renderTechniqueWithTooltips = (text: string) => {
                  const parts = [];
                  let remainingText = text;
                  
                  // Common climbing terms to detect
                  const terms = ['heel hook', 'crimp', 'jug', 'flag', 'smear', 'dyno', 'mantle', 'gaston', 'undercling'];
                  
                  terms.forEach(term => {
                    const regex = new RegExp(`\\b${term}s?\\b`, 'i');
                    if (regex.test(remainingText)) {
                      const parts = remainingText.split(regex);
                      const match = remainingText.match(regex);
                      if (match && parts.length > 1) {
                        return (
                          <span>
                            {parts[0]}
                            <ClimbingTooltip term={term} className="font-medium text-blue-600 dark:text-blue-400">
                              {match[0]}
                            </ClimbingTooltip>
                            {parts[1]}
                          </span>
                        );
                      }
                    }
                  });
                  
                  return text;
                };

                return (
                  <li key={index} className="flex items-start space-x-2">
                    <Check className="text-success h-5 w-5 mt-0.5" />
                    <span className="dark:text-gray-200">
                      {technique.toLowerCase().includes('heel hook') ? (
                        <>
                          Use <ClimbingTooltip term="heel hook" className="font-medium text-blue-600 dark:text-blue-400">heel hook</ClimbingTooltip> {technique.substring(technique.toLowerCase().indexOf('heel hook') + 9)}
                        </>
                      ) : technique.toLowerCase().includes('flag') ? (
                        <>
                          <ClimbingTooltip term="flag" className="font-medium text-blue-600 dark:text-blue-400">Flag</ClimbingTooltip> {technique.substring(technique.toLowerCase().indexOf('flag') + 4)}
                        </>
                      ) : technique.toLowerCase().includes('crimp') ? (
                        <>
                          {technique.substring(0, technique.toLowerCase().indexOf('crimp'))}
                          <ClimbingTooltip term="crimp" className="font-medium text-blue-600 dark:text-blue-400">crimp</ClimbingTooltip>
                          {technique.substring(technique.toLowerCase().indexOf('crimp') + 5)}
                        </>
                      ) : technique.toLowerCase().includes('dyno') ? (
                        <>
                          {technique.substring(0, technique.toLowerCase().indexOf('dyno'))}
                          <ClimbingTooltip term="dyno" className="font-medium text-blue-600 dark:text-blue-400">dyno</ClimbingTooltip>
                          {technique.substring(technique.toLowerCase().indexOf('dyno') + 4)}
                        </>
                      ) : technique.toLowerCase().includes('smear') ? (
                        <>
                          {technique.substring(0, technique.toLowerCase().indexOf('smear'))}
                          <ClimbingTooltip term="smear" className="font-medium text-blue-600 dark:text-blue-400">smear</ClimbingTooltip>
                          {technique.substring(technique.toLowerCase().indexOf('smear') + 5)}
                        </>
                      ) : (
                        technique
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          
          {/* Hold Breakdown */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Hold Breakdown</h3>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-success"></div>
              <span className="text-sm dark:text-gray-300">Start</span>
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <span className="text-sm dark:text-gray-300">
                Regular Holds ({analysis.holds.filter(h => h.type === 'regular').length})
              </span>
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-error"></div>
              <span className="text-sm dark:text-gray-300">
                Crux Section ({analysis.holds.filter(h => h.type === 'crux').length})
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-warning"></div>
              <span className="text-sm dark:text-gray-300">Finish</span>
            </div>
          </div>

          {/* Beta and Dream Routes Buttons */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            {analysis?.betaSequence && analysis.betaSequence.length > 0 && (
              <Button 
                onClick={() => setShowBetaOverlay(true)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <Eye className="h-4 w-4" />
                View Interactive Beta
              </Button>
            )}
            
            <Button 
              onClick={() => window.location.href = "/library"}
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
            >
              <Heart className="h-4 w-4" />
              View My Dream Routes
            </Button>
          </div>
        </div>
      </div>

      {/* Beta Overlay */}
      {analysis?.betaSequence && image && (
        <BetaOverlay
          image={image}
          holds={analysis.holds}
          betaSequence={analysis.betaSequence}
          containerWidth={800}
          containerHeight={600}
          visible={showBetaOverlay}
          onClose={() => setShowBetaOverlay(false)}
        />
      )}
    </>
  );
};

export default RouteAnalysisSheet;
