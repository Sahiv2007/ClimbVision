import { ClimbingHold, ClimbingRoute, HoldType } from "@shared/schema";

export interface RouteAnalysis {
  difficulty: string;
  gradeType: "V" | "YDS" | "French";
  routeType: string;
  cruxDescription: string;
  techniques: string[];
  holds: ClimbingHold[];
}

export interface SavedRoute extends RouteAnalysis {
  id: number;
  name: string;
  image: string;
  createdAt: string;
  distance?: number;
}
