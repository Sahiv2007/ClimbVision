import type {
  User,
  ClimbingRoute,
  InsertRoute,
  RouteRating,
  InsertRating,
  CommunityRoute,
  InsertCommunityRoute,
  ClimbingSession,
  InsertClimbingSession,
  UserStats,
  ClimbingGoal,
  InsertClimbingGoal,
} from "@shared/schema";

/** Fields a user may change on their own profile; anything else must never come from a request body. */
export const PROFILE_FIELDS = [
  "firstName", "lastName", "nickname", "name", "location", "city", "address",
  "latitude", "longitude", "preferredGym", "experience", "favoriteClimbingType",
] as const;

export function pickProfileFields(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of PROFILE_FIELDS) if (data[f] !== undefined) out[f] = data[f];
  return out;
}

// Simple grade comparison - could be enhanced with proper grade conversion
export function isHigherGrade(newGrade: string, currentGrade: string | null | undefined): boolean {
  if (!currentGrade) return true;
  return newGrade > currentGrade;
}

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserById(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  verifyUserEmail(userId: number): Promise<void>;
  setPasswordResetToken(userId: number, token: string, expires: Date): Promise<void>;
  resetUserPassword(userId: number, hashedPassword: string): Promise<void>;
  updateUserProfile(userId: number, profileData: Record<string, unknown>): Promise<User>;
  
  // Route-related methods
  createRoute(route: InsertRoute): Promise<ClimbingRoute>;
  getRouteById(id: number): Promise<ClimbingRoute | undefined>;
  getAllRoutes(): Promise<ClimbingRoute[]>;
  getPopularRoutes(): Promise<ClimbingRoute[]>;
  deleteRoute(id: number): Promise<boolean>;
  updateRouteName(id: number, name: string): Promise<ClimbingRoute>;
  
  // Rating-related methods
  createRating(rating: InsertRating): Promise<RouteRating>;
  getRatingsForRoute(routeId: number): Promise<RouteRating[]>;
  getUserRatingForRoute(routeId: number, userId: number): Promise<RouteRating | undefined>;
  getAverageRatingForRoute(routeId: number): Promise<{ averageQuality: number; averageDifficulty: number; averageSafety: number; totalRatings: number }>;
  
  // Community route methods
  createCommunityRoute(route: InsertCommunityRoute): Promise<CommunityRoute>;
  getAllCommunityRoutes(): Promise<CommunityRoute[]>;
  getCommunityRouteById(id: number): Promise<CommunityRoute | undefined>;
  
  // Climbing history methods
  createClimbingSession(session: InsertClimbingSession): Promise<ClimbingSession>;
  getUserClimbingSessions(userId: number): Promise<ClimbingSession[]>;
  getUserStats(userId: number): Promise<UserStats | undefined>;
  updateUserStats(userId: number, stats: Partial<UserStats>): Promise<UserStats>;
  
  // Goal methods
  createClimbingGoal(goal: InsertClimbingGoal): Promise<ClimbingGoal>;
  getUserGoals(userId: number): Promise<ClimbingGoal[]>;
  updateGoalProgress(goalId: number, progress: number): Promise<ClimbingGoal>;
}
