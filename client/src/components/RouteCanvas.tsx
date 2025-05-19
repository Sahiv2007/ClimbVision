import { useEffect, useRef } from "react";
import { Stage, Layer, Circle, Line } from "react-konva";
import { ClimbingHold } from "@shared/schema";

interface RouteCanvasProps {
  holds: ClimbingHold[];
  containerWidth: number;
  containerHeight: number;
}

const holdColors = {
  start: { fill: "rgba(16, 185, 129, 0.7)", stroke: "#10B981" },
  regular: { fill: "rgba(59, 130, 246, 0.7)", stroke: "#3B82F6" },
  crux: { fill: "rgba(239, 68, 68, 0.7)", stroke: "#EF4444" },
  finish: { fill: "rgba(245, 158, 11, 0.7)", stroke: "#F59E0B" },
};

const RouteCanvas = ({ holds, containerWidth, containerHeight }: RouteCanvasProps) => {
  const stageRef = useRef<any>(null);

  // Create a path connecting the holds in order
  const getPathPoints = () => {
    if (!holds || holds.length < 2) return [];
    
    // Sort holds by Y position (from bottom to top)
    const sortedHolds = [...holds].sort((a, b) => b.y - a.y);
    
    const points: number[] = [];
    sortedHolds.forEach(hold => {
      points.push(hold.x * containerWidth / 100);
      points.push(hold.y * containerHeight / 100);
    });
    
    return points;
  };

  return (
    <Stage 
      width={containerWidth} 
      height={containerHeight} 
      ref={stageRef}
    >
      <Layer>
        {/* Draw the route path first (underneath the holds) */}
        <Line
          points={getPathPoints()}
          stroke="#3B82F6"
          strokeWidth={4}
          lineCap="round"
          lineJoin="round"
          dash={[10, 10]}
          opacity={0.7}
        />
        
        {/* Draw all holds on top of the path */}
        {holds?.map((hold, index) => (
          <Circle
            key={index}
            x={hold.x * containerWidth / 100}
            y={hold.y * containerHeight / 100}
            radius={15}
            fill={holdColors[hold.type].fill}
            stroke={holdColors[hold.type].stroke}
            strokeWidth={2}
          />
        ))}
      </Layer>
    </Stage>
  );
};

export default RouteCanvas;
