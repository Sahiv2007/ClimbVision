import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, User } from "lucide-react";
import { useLocation } from "wouter";

interface ProfileCompletionPromptProps {
  userProfile: any;
  isVisible: boolean;
  onDismiss: () => void;
}

const ProfileCompletionPrompt = ({ userProfile, isVisible, onDismiss }: ProfileCompletionPromptProps) => {
  const [, setLocation] = useLocation();

  if (!isVisible) return null;

  // Check if profile has missing critical information
  const missingFields = [];
  if (!userProfile?.firstName && !userProfile?.lastName && !userProfile?.nickname) missingFields.push("name");
  if (!userProfile?.location && !userProfile?.city) missingFields.push("location");

  // Don't show if profile is complete or user is not authenticated
  if (missingFields.length === 0 || !userProfile) return null;

  const handleCompleteProfile = () => {
    onDismiss();
    setLocation("/profile");
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 md:left-auto md:right-4 md:w-80">
      <Card className="bg-primary text-primary-foreground shadow-lg">
        <CardContent className="p-4 bg-[#374151]">
          <div className="flex items-start gap-3">
            <User className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm mb-1">Complete Your Profile</h3>
              <p className="text-xs opacity-90 mb-3">
                Add your information to get personalized climbing recommendations and better route suggestions.
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={handleCompleteProfile}
                  size="sm"
                  className="text-xs h-7 bg-[#248a5e]"
                >
                  Complete Profile
                </Button>
                <Button
                  onClick={onDismiss}
                  size="sm"
                  variant="ghost"
                  className="text-xs h-7 text-primary-foreground/80 hover:text-primary-foreground"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileCompletionPrompt;