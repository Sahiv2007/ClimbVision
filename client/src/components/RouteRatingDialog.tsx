import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Shield, Mountain } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RouteRatingDialogProps {
  routeId: number | null;
  routeName: string;
  onClose: () => void;
}

interface Rating {
  id: number;
  qualityRating: number;
  difficultyRating: number;
  safetyRating: number;
  review: string | null;
  wouldRecommend: boolean;
  createdAt: string;
}

interface RatingData {
  ratings: Rating[];
  averages: {
    averageQuality: number;
    averageDifficulty: number;
    averageSafety: number;
    totalRatings: number;
  };
}

const StarRating = ({ 
  rating, 
  onRatingChange, 
  readonly = false 
}: { 
  rating: number; 
  onRatingChange?: (rating: number) => void; 
  readonly?: boolean; 
}) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-5 h-5 cursor-pointer transition-colors ${
            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
          onClick={() => !readonly && onRatingChange?.(star)}
        />
      ))}
    </div>
  );
};

const DifficultyRating = ({ 
  rating, 
  onRatingChange, 
  readonly = false 
}: { 
  rating: number; 
  onRatingChange?: (rating: number) => void; 
  readonly?: boolean; 
}) => {
  const labels = ["Much Easier", "Easier", "About Right", "Harder", "Much Harder"];
  
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((level) => (
        <button
          key={level}
          type="button"
          disabled={readonly}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            level <= rating 
              ? "bg-blue-500 text-white" 
              : "bg-gray-200 text-gray-600 hover:bg-gray-300"
          }`}
          onClick={() => !readonly && onRatingChange?.(level)}
        >
          {level}
        </button>
      ))}
      {rating > 0 && (
        <span className="text-xs text-gray-600 ml-2">{labels[rating - 1]}</span>
      )}
    </div>
  );
};

export const RouteRatingDialog = ({ routeId, routeName, onClose }: RouteRatingDialogProps) => {
  const [qualityRating, setQualityRating] = useState(0);
  const [difficultyRating, setDifficultyRating] = useState(0);
  const [safetyRating, setSafetyRating] = useState(0);
  const [review, setReview] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState(false);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch existing ratings
  const { data: ratingData, isLoading } = useQuery<RatingData>({
    queryKey: ["/api/routes", routeId, "ratings"],
    enabled: !!routeId,
  });

  // Create rating mutation using new endpoint
  const createRatingMutation = useMutation({
    mutationFn: async (data: any) => {
      console.log("🚀 Frontend: Starting rating submission", data);
      const response = await fetch("/api/ratings/new", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          routeId: routeId
        }),
      });
      
      console.log("📡 Frontend: Response received", response.status, response.ok);
      
      if (!response.ok) {
        console.error("❌ Frontend: Request failed");
        throw new Error("Failed to create rating");
      }
      
      try {
        const result = await response.json();
        console.log("✅ Frontend: Success result", result);
        return result;
      } catch (jsonError) {
        console.error("❌ JSON parsing failed:", jsonError);
        const responseText = await response.text();
        console.error("Raw response:", responseText);
        throw new Error("Invalid JSON response");
      }
    },
    onSuccess: (data) => {
      console.log("🎉 Frontend: onSuccess called", data);
      queryClient.invalidateQueries({ queryKey: ["/api/routes", routeId, "ratings"] });
      // Show success notification
      toast({
        title: "Rating Submitted!",
        description: "Thank you for sharing your feedback with the climbing community.",
      });
      // Reset form
      setQualityRating(0);
      setDifficultyRating(0);
      setSafetyRating(0);
      setReview("");
      setWouldRecommend(false);
      // Close dialog
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error Submitting Rating",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (qualityRating === 0 || difficultyRating === 0 || safetyRating === 0) {
      toast({
        title: "Please Complete All Fields",
        description: "Please rate quality, difficulty accuracy, and safety before submitting.",
        variant: "destructive",
      });
      return;
    }

    createRatingMutation.mutate({
      qualityRating,
      difficultyRating,
      safetyRating,
      review: review.trim() || null,
      wouldRecommend,
    });
  };

  if (!routeId) return null;

  return (
    <Dialog open={!!routeId} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mountain className="w-5 h-5" />
            Rate: {routeName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-4">
              <p className="text-gray-500">Loading community ratings...</p>
            </div>
          )}

          {/* Current Ratings Summary */}
          {ratingData && ratingData.averages && ratingData.averages.totalRatings > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Community Ratings ({ratingData.averages.totalRatings} reviews)
              </h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>Quality: {ratingData.averages.averageQuality}/5</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Mountain className="w-4 h-4 text-blue-500" />
                    <span>Difficulty: {ratingData.averages.averageDifficulty}/5</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span>Safety: {ratingData.averages.averageSafety}/5</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Rating Form */}
          <form onSubmit={handleSubmitRating} className="space-y-4">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4" />
                Route Quality
              </Label>
              <StarRating rating={qualityRating} onRatingChange={setQualityRating} />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Mountain className="w-4 h-4" />
                Difficulty Accuracy
              </Label>
              <DifficultyRating rating={difficultyRating} onRatingChange={setDifficultyRating} />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4" />
                Safety
              </Label>
              <StarRating rating={safetyRating} onRatingChange={setSafetyRating} />
            </div>

            <div>
              <Label htmlFor="review">Review (Optional)</Label>
              <Textarea
                id="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience on this route..."
                className="mt-2"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="recommend"
                checked={wouldRecommend}
                onChange={(e) => setWouldRecommend(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="recommend">I would recommend this route to others</Label>
            </div>

            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={createRatingMutation.isPending}
                className="flex-1"
              >
                {createRatingMutation.isPending ? "Submitting..." : "Submit Rating"}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </form>

          {/* Recent Reviews */}
          {ratingData && ratingData.ratings && ratingData.ratings.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Recent Reviews</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {ratingData.ratings.slice(0, 5).map((rating) => (
                  <div key={rating.id} className="border-l-4 border-blue-500 pl-3 py-2">
                    <div className="flex items-center gap-4 mb-1">
                      <StarRating rating={rating.qualityRating} readonly />
                      <Badge variant="outline" className="text-xs">
                        Difficulty: {rating.difficultyRating}/5
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Safety: {rating.safetyRating}/5
                      </Badge>
                    </div>
                    {rating.review && (
                      <p className="text-sm text-gray-600 mt-1">{rating.review}</p>
                    )}
                    {rating.wouldRecommend && (
                      <Badge variant="secondary" className="text-xs mt-1">
                        Recommended
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};