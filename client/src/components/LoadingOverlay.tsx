interface LoadingOverlayProps {
  visible: boolean;
  progress?: number;
}

const LoadingOverlay = ({ visible, progress = 75 }: LoadingOverlayProps) => {
  if (!visible) return null;
  
  return (
    <div className="absolute inset-0 bg-[#1F2937]/70 flex flex-col items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-[85%] max-w-sm">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mb-4"></div>
          <h3 className="text-xl font-bold mb-2">Analyzing Route</h3>
          <p className="text-gray-600 text-center mb-4">
            Our AI is analyzing the climbing route and identifying key holds...
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
            <div 
              className="bg-[#10B981] h-2 rounded-full" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500">{progress}% Complete</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
