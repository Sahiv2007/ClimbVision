import { useCallback, useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { Camera, FlashlightOff, Zap, Image, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

interface CameraComponentProps {
  onCapture: (imageSrc: string) => void;
  onOpenGallery: () => void;
}

const CameraComponent = ({ onCapture, onOpenGallery }: CameraComponentProps) => {
  const webcamRef = useRef<Webcam>(null);
  const [flash, setFlash] = useState(false);
  const [hasFlash, setHasFlash] = useState(false);
  const [isFrontCamera, setIsFrontCamera] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check if device has flash
    if (navigator.mediaDevices && "getDisplayMedia" in navigator.mediaDevices) {
      try {
        if ("torch" in (window as any)) {
          setHasFlash(true);
        }
      } catch (e) {
        console.log("Flash not available", e);
      }
    }
  }, []);

  const toggleFlash = useCallback(() => {
    if (hasFlash) {
      setFlash(!flash);
      try {
        const track = (webcamRef.current?.video?.srcObject as MediaStream | null)?.getVideoTracks()[0] as (MediaStreamTrack & { getCapabilities(): any }) | undefined;
        if (track && (track.getCapabilities() as any).torch) {
          track.applyConstraints({
            advanced: [{ torch: !flash } as any],
          });
        }
      } catch (e) {
        console.log("Flash toggle error", e);
      }
    }
  }, [flash, hasFlash]);

  const toggleCamera = useCallback(() => {
    setIsFrontCamera(!isFrontCamera);
    setFacingMode(isFrontCamera ? "environment" : "user");
  }, [isFrontCamera]);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      onCapture(imageSrc);
    }
  }, [onCapture]);

  const handleBackToHome = () => {
    setLocation("/");
  };

  return (
    <div className="relative h-full">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={{
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        }}
        className="h-full w-full object-cover"
      />

      {/* Back Button */}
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

      <div className="absolute bottom-28 inset-x-0 flex justify-center items-center space-x-6 z-30 px-4">
        <Button 
          onClick={onOpenGallery}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-white/80 backdrop-blur shadow-lg"
        >
          <Image className="h-6 w-6 text-dark" />
        </Button>
        <Button
          onClick={capture}
          className="flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg p-0"
        >
          <div className="w-16 h-16 rounded-full border-4 border-[#10B981]"></div>
        </Button>
        <Button
          onClick={toggleFlash}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-white/80 backdrop-blur shadow-lg"
          disabled={!hasFlash}
        >
          {flash ? (
            <Zap className={`h-6 w-6 ${flash ? "text-[#F59E0B]" : "text-dark"}`} />
          ) : (
            <FlashlightOff className="h-6 w-6 text-dark" />
          )}
        </Button>
      </div>
    </div>
  );
};

export default CameraComponent;
