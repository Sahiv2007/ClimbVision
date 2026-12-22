import {
  type User,
  type ClimbingRoute,
  type InsertRoute,
  type RouteRating,
  type CommunityRoute,
  type InsertCommunityRoute,
  type ClimbingSession,
  type InsertClimbingSession,
  type UserStats,
  type ClimbingGoal,
  type InsertClimbingGoal,
} from "@shared/schema";
import { type IStorage, isHigherGrade, pickProfileFields } from "./storageTypes";
import { SAMPLE_ROUTES } from "./sampleRoutes";

/** Non-persistent store: everything is lost on restart. Development fallback only. */
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private routes: Map<number, ClimbingRoute>;
  private ratings: Map<number, RouteRating>;
  private communityRoutes: Map<number, CommunityRoute>;
  private climbingSessions: Map<number, ClimbingSession>;
  private userStatsMap: Map<number, UserStats>;
  private climbingGoals: Map<number, ClimbingGoal>;
  private currentUserId: number;
  private currentRouteId: number;
  private currentRatingId: number;
  private currentCommunityRouteId: number;
  private currentSessionId: number;
  private currentGoalId: number;

  constructor() {
    this.users = new Map();
    this.routes = new Map();
    this.ratings = new Map();
    this.communityRoutes = new Map();
    this.climbingSessions = new Map();
    this.userStatsMap = new Map();
    this.climbingGoals = new Map();
    this.currentUserId = 1;
    this.currentRouteId = 1;
    this.currentRatingId = 1;
    this.currentCommunityRouteId = 1;
    this.currentSessionId = 1;
    this.currentGoalId = 1;
    
    // Add some initial sample data for the routes
    this.initSampleRoutes();
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserById(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const wanted = email.toLowerCase();
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === wanted,
    );
  }

  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.verificationToken === token,
    );
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.resetPasswordToken === token,
    );
  }

  async createUser(userData: any): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      id,
      email: String(userData.email).toLowerCase(),
      username: userData.username || null,
      password: userData.password || null,
      name: userData.name || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      nickname: userData.nickname || null,
      profileImageUrl: userData.profileImageUrl || null,
      location: userData.location || null,
      city: userData.city || null,
      address: userData.address || null,
      latitude: userData.latitude || null,
      longitude: userData.longitude || null,
      preferredGym: userData.preferredGym || null,
      experience: userData.experience || "Beginner",
      favoriteClimbingType: userData.favoriteClimbingType || "Bouldering",
      googleId: userData.googleId || null,
      emailVerified: userData.emailVerified || false,
      verificationToken: userData.verificationToken || null,
      resetPasswordToken: userData.resetPasswordToken || null,
      resetPasswordExpires: userData.resetPasswordExpires || null,
      isGuest: userData.isGuest || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async verifyUserEmail(userId: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.emailVerified = true;
      user.verificationToken = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async setPasswordResetToken(userId: number, token: string, expires: Date): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.resetPasswordToken = token;
      user.resetPasswordExpires = expires;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async resetUserPassword(userId: number, hashedPassword: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.password = hashedPassword;
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async updateUserProfile(userId: number, rawProfileData: Record<string, unknown>): Promise<User> {
    const profileData = pickProfileFields(rawProfileData);
    const user = this.users.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Update only the fields that are provided
    const updatedUser = {
      ...user,
      ...profileData,
      updatedAt: new Date(),
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async createRoute(insertRoute: InsertRoute): Promise<ClimbingRoute> {
    const id = this.currentRouteId++;
    const route: ClimbingRoute = {
      ...insertRoute,
      id,
      userId: insertRoute.userId ?? null,
      cruxDescription: insertRoute.cruxDescription ?? null,
    } as ClimbingRoute;
    this.routes.set(id, route);
    return route;
  }
  
  async getRouteById(id: number): Promise<ClimbingRoute | undefined> {
    return this.routes.get(id);
  }
  
  async getAllRoutes(): Promise<ClimbingRoute[]> {
    return Array.from(this.routes.values());
  }
  
  async getPopularRoutes(): Promise<ClimbingRoute[]> {
    // Return sample routes with distance information
    return Array.from(this.routes.values())
      .map(route => ({
        ...route,
        distance: Math.round(Math.random() * 10 * 10) / 10 // Random distance between 0-10 miles with 1 decimal place
      }))
      .sort((a, b) => (a.distance || 0) - (b.distance || 0))
      .slice(0, 5); // Return closest 5 routes
  }
  
  async deleteRoute(id: number): Promise<boolean> {
    return this.routes.delete(id);
  }

  async updateRouteName(id: number, name: string): Promise<ClimbingRoute> {
    const route = this.routes.get(id);
    if (!route) throw new Error("Route not found");
    const updated = { ...route, name };
    this.routes.set(id, updated);
    return updated;
  }
  
  // Initialize with some sample routes
  // Rating-related methods
  async createRating(ratingData: any): Promise<RouteRating> {
    const id = this.currentRatingId++;
    const rating: RouteRating = { 
      id,
      routeId: ratingData.routeId,
      userId: ratingData.userId,
      qualityRating: ratingData.qualityRating,
      difficultyRating: ratingData.difficultyRating,
      safetyRating: ratingData.safetyRating,
      review: ratingData.review || "",
      wouldRecommend: ratingData.wouldRecommend,
      createdAt: ratingData.createdAt || new Date().toISOString()
    };
    this.ratings.set(id, rating);
    return rating;
  }

  async getRatingsForRoute(routeId: number): Promise<RouteRating[]> {
    return Array.from(this.ratings.values()).filter(rating => rating.routeId === routeId);
  }

  async getUserRatingForRoute(routeId: number, userId: number): Promise<RouteRating | undefined> {
    return Array.from(this.ratings.values()).find(rating => 
      rating.routeId === routeId && rating.userId === userId
    );
  }

  async getAverageRatingForRoute(routeId: number): Promise<{ averageQuality: number; averageDifficulty: number; averageSafety: number; totalRatings: number }> {
    const ratings = await this.getRatingsForRoute(routeId);
    if (ratings.length === 0) {
      return { averageQuality: 0, averageDifficulty: 0, averageSafety: 0, totalRatings: 0 };
    }

    const totals = ratings.reduce((acc, rating) => ({
      quality: acc.quality + rating.qualityRating,
      difficulty: acc.difficulty + rating.difficultyRating,
      safety: acc.safety + rating.safetyRating
    }), { quality: 0, difficulty: 0, safety: 0 });

    return {
      averageQuality: Math.round((totals.quality / ratings.length) * 10) / 10,
      averageDifficulty: Math.round((totals.difficulty / ratings.length) * 10) / 10,
      averageSafety: Math.round((totals.safety / ratings.length) * 10) / 10,
      totalRatings: ratings.length
    };
  }

  // Community route methods
  async createCommunityRoute(insertRoute: InsertCommunityRoute): Promise<CommunityRoute> {
    const id = this.currentCommunityRouteId++;
    const route: CommunityRoute = { 
      ...insertRoute, 
      id,
      submittedBy: insertRoute.submittedBy ?? null,
      averageRating: null,
      totalRatings: 0,
      createdAt: new Date().toISOString()
    };
    this.communityRoutes.set(id, route);
    return route;
  }

  async getAllCommunityRoutes(): Promise<CommunityRoute[]> {
    return Array.from(this.communityRoutes.values());
  }

  async getCommunityRouteById(id: number): Promise<CommunityRoute | undefined> {
    return this.communityRoutes.get(id);
  }

  // Climbing history methods
  async createClimbingSession(sessionData: InsertClimbingSession): Promise<ClimbingSession> {
    const id = this.currentSessionId++;
    const session: ClimbingSession = { 
      ...sessionData, 
      id,
      location: sessionData.location ?? null,
      routeId: sessionData.routeId ?? null,
      completed: sessionData.completed ?? false,
      attempts: sessionData.attempts ?? 1,
      notes: sessionData.notes ?? null,
      duration: sessionData.duration ?? null,
      createdAt: new Date(),
      sessionDate: sessionData.sessionDate || new Date()
    };
    this.climbingSessions.set(id, session);
    
    // Update user stats when a session is created
    await this.updateStatsFromSession(session);
    
    return session;
  }

  async getUserClimbingSessions(userId: number): Promise<ClimbingSession[]> {
    return Array.from(this.climbingSessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime());
  }

  async getUserStats(userId: number): Promise<UserStats | undefined> {
    return this.userStatsMap.get(userId);
  }

  async updateUserStats(userId: number, stats: Partial<UserStats>): Promise<UserStats> {
    const existingStats = this.userStatsMap.get(userId);
    const updatedStats: UserStats = {
      id: existingStats?.id || userId,
      userId,
      totalSessions: stats.totalSessions ?? existingStats?.totalSessions ?? 0,
      totalRoutes: stats.totalRoutes ?? existingStats?.totalRoutes ?? 0,
      highestGrade: stats.highestGrade ?? existingStats?.highestGrade ?? null,
      favoriteRouteType: stats.favoriteRouteType ?? existingStats?.favoriteRouteType ?? null,
      totalClimbingTime: stats.totalClimbingTime ?? existingStats?.totalClimbingTime ?? 0,
      currentStreak: stats.currentStreak ?? existingStats?.currentStreak ?? 0,
      longestStreak: stats.longestStreak ?? existingStats?.longestStreak ?? 0,
      updatedAt: new Date()
    };
    
    this.userStatsMap.set(userId, updatedStats);
    return updatedStats;
  }

  async createClimbingGoal(goalData: InsertClimbingGoal): Promise<ClimbingGoal> {
    const id = this.currentGoalId++;
    const goal: ClimbingGoal = { 
      ...goalData, 
      id,
      completed: goalData.completed ?? false,
      targetGrade: goalData.targetGrade ?? null,
      targetCount: goalData.targetCount ?? null,
      currentProgress: goalData.currentProgress ?? 0,
      deadline: goalData.deadline ?? null,
      createdAt: new Date()
    };
    this.climbingGoals.set(id, goal);
    return goal;
  }

  async getUserGoals(userId: number): Promise<ClimbingGoal[]> {
    return Array.from(this.climbingGoals.values())
      .filter(goal => goal.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateGoalProgress(goalId: number, progress: number): Promise<ClimbingGoal> {
    const goal = this.climbingGoals.get(goalId);
    if (!goal) {
      throw new Error("Goal not found");
    }
    
    const updatedGoal: ClimbingGoal = {
      ...goal,
      currentProgress: progress,
      completed: goal.targetCount ? progress >= goal.targetCount : false
    };
    
    this.climbingGoals.set(goalId, updatedGoal);
    return updatedGoal;
  }

  private async updateStatsFromSession(session: ClimbingSession): Promise<void> {
    const currentStats = this.userStatsMap.get(session.userId);
    
    await this.updateUserStats(session.userId, {
      totalSessions: (currentStats?.totalSessions || 0) + 1,
      totalRoutes: session.completed ? (currentStats?.totalRoutes || 0) + 1 : currentStats?.totalRoutes,
      totalClimbingTime: (currentStats?.totalClimbingTime || 0) + (session.duration || 0),
      favoriteRouteType: session.routeType,
      highestGrade: isHigherGrade(session.difficulty, currentStats?.highestGrade ?? null) ? session.difficulty : currentStats?.highestGrade
    });
  }


  private initSampleRoutes(): void {
    SAMPLE_ROUTES.forEach(route => {
      const id = this.currentRouteId++;
      this.routes.set(id, { ...route, id });
    });
  }
}
