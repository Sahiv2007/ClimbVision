import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Camera from "@/components/Camera";
import LoadingOverlay from "@/components/LoadingOverlay";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import RouteCanvas from "@/components/RouteCanvas";
import { AnalysisResponse } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { takePendingImage } from "@/lib/pendingImage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

const CameraView = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  // Keep track of container size for canvas overlay
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Analyze image mutation
  const analyzeMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => Math.min(prev + 5, 95));
      }, 300);
      
      try {
        const response = await apiRequest("POST", "/api/analyze", { image: imageData });
        return response as AnalysisResponse;
      } finally {
        clearInterval(progressInterval);
        setAnalysisProgress(100);
      }
    },
    onSuccess: () => {
      setTimeout(() => {
        setAnalysisVisible(true);
      }, 500);
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
      setCapturedImage(null);
    }
  });

  const handleCapture = (imageSrc: string) => {
    setCapturedImage(imageSrc);
    analyzeMutation.mutate(imageSrc);
  };

  // A photo chosen on the Home page arrives here via a one-shot handoff; analyze it straight away.
  useEffect(() => {
    const image = takePendingImage();
    if (image) handleCapture(image);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenGallery = () => {
    // Create a file input element and trigger it
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imageSrc = event.target?.result as string;
          handleCapture(imageSrc);
        };
        reader.readAsDataURL(file);
      }
    };
    fileInput.click();
  };

  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setCapturedImage(null);
    analyzeMutation.reset();
    setAnalysisProgress(0);
  };

  const handleBackToHome = () => {
    setCapturedImage(null);
    analyzeMutation.reset();
    setAnalysisProgress(0);
    setLocation("/");
  };
  
  return (
    <div className="main-content relative h-full w-full" ref={containerRef}>
      {/* Back Button - Always visible when photo is captured or analyzing */}
      {capturedImage && (
        <div className="absolute top-4 left-4 z-50">
          <Button
            onClick={handleBackToHome}
            variant="outline"
            size="sm"
            className="bg-white/90 backdrop-blur-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      )}

      {capturedImage ? (
        <div className="h-full">
          <img 
            src={capturedImage} 
            alt="Captured climbing wall" 
            className="absolute inset-0 w-full h-full object-cover" 
          />
          {analyzeMutation.data && (
            <div className="camera-overlay">
              <RouteCanvas 
                holds={analyzeMutation.data.holds} 
                containerWidth={containerSize.width} 
                containerHeight={containerSize.height} 
              />
            </div>
          )}
        </div>
      ) : (
        <Camera onCapture={handleCapture} onOpenGallery={handleOpenGallery} />
      )}
      
      <LoadingOverlay 
        visible={analyzeMutation.isPending} 
        progress={analysisProgress} 
      />
      
      <RouteAnalysisSheet 
        analysis={analyzeMutation.data || null} 
        image={capturedImage}
        onClose={closeAnalysis}
        visible={analysisVisible}
      />
    </div>
  );
};

export default CameraView;
