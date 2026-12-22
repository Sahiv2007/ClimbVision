import { ClimbingHold, ClimbingRoute, HoldType } from "@shared/schema";

export interface BetaMove {
  moveNumber: number;
  description: string;
  handPositions: number[]; // hold IDs for hand positions
  footPositions: string[]; // descriptions of foot placements
  technique: string;
  difficulty: "easy" | "moderate" | "hard" | "crux";
  tip: string;
}

export interface RouteAnalysis {
  difficulty: string;
  gradeType: "V" | "YDS" | "French";
  routeType: string;
  cruxDescription: string;
  techniques: string[];
  holds: ClimbingHold[];
  betaSequence?: BetaMove[];
  routeDescription?: string;
  gradeConfidence?: "low" | "medium" | "high";
  warnings?: string[];
}

export interface SavedRoute extends RouteAnalysis {
  id: number;
  name: string;
  image: string;
  createdAt: string;
  distance?: number;
}
