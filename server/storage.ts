import { 
  users, 
  climbingRoutes, 
  routeRatings, 
  communityRoutes,
  climbingSessions,
  userStats,
  climbingGoals,
  type User, 
  type InsertUser, 
  type ClimbingRoute, 
  type InsertRoute, 
  type RouteRating, 
  type InsertRating, 
  type CommunityRoute, 
  type InsertCommunityRoute,
  type ClimbingSession,
  type InsertClimbingSession,
  type UserStats,
  type InsertUserStats,
  type ClimbingGoal,
  type InsertClimbingGoal,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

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
  
  // Route-related methods
  createRoute(route: InsertRoute): Promise<ClimbingRoute>;
  getRouteById(id: number): Promise<ClimbingRoute | undefined>;
  getAllRoutes(): Promise<ClimbingRoute[]>;
  getPopularRoutes(): Promise<ClimbingRoute[]>;
  deleteRoute(id: number): Promise<boolean>;
  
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
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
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
      email: userData.email,
      username: userData.username || null,
      password: userData.password || null,
      name: userData.name || null,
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

  async updateUserProfile(userId: number, profileData: any): Promise<User> {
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
    const route: ClimbingRoute = { ...insertRoute, id };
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
      highestGrade: this.isHigherGrade(session.difficulty, currentStats?.highestGrade) ? session.difficulty : currentStats?.highestGrade
    });
  }

  private isHigherGrade(newGrade: string, currentGrade: string | null): boolean {
    if (!currentGrade) return true;
    // Simple grade comparison - could be enhanced with proper grade conversion
    return newGrade > currentGrade;
  }

  private initSampleRoutes(): void {
    const sampleRoutes: Omit<ClimbingRoute, 'id'>[] = [
      {
        userId: 1,
        name: "Devil's Lake - Balanced Rock",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        difficulty: "5.7",
        gradeType: "YDS",
        routeType: "Trad",
        cruxDescription: "Classic Wisconsin quartzite climbing with excellent friction and solid protection opportunities.",
        techniques: ["Quartzite face climbing", "Crack protection", "Friction footwork"],
        holds: [
          { id: 1, type: "start", x: 50, y: 85 },
          { id: 2, type: "regular", x: 45, y: 75 },
          { id: 3, type: "regular", x: 55, y: 65 },
          { id: 4, type: "crux", x: 45, y: 55 },
          { id: 5, type: "regular", x: 50, y: 45 },
          { id: 6, type: "regular", x: 45, y: 35 },
          { id: 7, type: "finish", x: 50, y: 25 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Holy Hill Boulders",
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        difficulty: "V3",
        gradeType: "V",
        routeType: "Boulder",
        cruxDescription: "Local granite bouldering with technical moves and good holds. Perfect for training sessions.",
        techniques: ["Heel hooks on granite", "Mantling technique", "Dynamic movement to holds"],
        holds: [
          { id: 1, type: "start", x: 48, y: 90 },
          { id: 2, type: "regular", x: 52, y: 80 },
          { id: 3, type: "regular", x: 45, y: 70 },
          { id: 4, type: "crux", x: 55, y: 60 },
          { id: 5, type: "crux", x: 50, y: 50 },
          { id: 6, type: "regular", x: 45, y: 40 },
          { id: 7, type: "regular", x: 55, y: 30 },
          { id: 8, type: "finish", x: 50, y: 20 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Blue Mounds - East Face",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        difficulty: "V4",
        gradeType: "V",
        routeType: "Boulder",
        cruxDescription: "Challenging quartzite bouldering with technical sequences and varied holds.",
        techniques: ["Quartzite friction", "Small hold crimping", "Precise footwork"],
        holds: [
          { id: 1, type: "start", x: 45, y: 85 },
          { id: 2, type: "regular", x: 55, y: 75 },
          { id: 3, type: "regular", x: 50, y: 65 },
          { id: 4, type: "crux", x: 45, y: 55 },
          { id: 5, type: "crux", x: 55, y: 45 },
          { id: 6, type: "regular", x: 50, y: 35 },
          { id: 7, type: "finish", x: 45, y: 20 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Sunset Crack",
        image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        difficulty: "5.11a",
        gradeType: "YDS",
        routeType: "Trad",
        cruxDescription: "Sustained crack climbing requiring various jamming techniques.",
        techniques: ["Hand jamming technique", "Rest when possible", "Use efficient foot jams"],
        holds: [
          { id: 1, type: "start", x: 48, y: 90 },
          { id: 2, type: "regular", x: 52, y: 80 },
          { id: 3, type: "regular", x: 48, y: 70 },
          { id: 4, type: "regular", x: 52, y: 60 },
          { id: 5, type: "crux", x: 48, y: 50 },
          { id: 6, type: "crux", x: 52, y: 40 },
          { id: 7, type: "regular", x: 48, y: 30 },
          { id: 8, type: "finish", x: 52, y: 20 }
        ],
        createdAt: new Date().toISOString()
      }
    ];
    
    sampleRoutes.forEach(route => {
      const id = this.currentRouteId++;
      this.routes.set(id, { ...route, id });
    });
  }
}

// DatabaseStorage implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createRoute(insertRoute: InsertRoute): Promise<ClimbingRoute> {
    const [route] = await db
      .insert(climbingRoutes)
      .values(insertRoute)
      .returning();
    return route;
  }

  async getRouteById(id: number): Promise<ClimbingRoute | undefined> {
    const [route] = await db.select().from(climbingRoutes).where(eq(climbingRoutes.id, id));
    return route || undefined;
  }

  async getAllRoutes(): Promise<ClimbingRoute[]> {
    return await db.select().from(climbingRoutes).orderBy(desc(climbingRoutes.id));
  }

  async getPopularRoutes(): Promise<ClimbingRoute[]> {
    return await db.select().from(climbingRoutes).orderBy(desc(climbingRoutes.id));
  }

  async deleteRoute(id: number): Promise<boolean> {
    const result = await db.delete(climbingRoutes).where(eq(climbingRoutes.id, id));
    return result.rowCount > 0;
  }

  async createRating(rating: any): Promise<RouteRating> {
    const [newRating] = await db
      .insert(routeRatings)
      .values({
        routeId: rating.routeId,
        userId: rating.userId,
        qualityRating: rating.qualityRating,
        difficultyRating: rating.difficultyRating,
        safetyRating: rating.safetyRating,
        review: rating.review || "",
        wouldRecommend: rating.wouldRecommend,
        createdAt: rating.createdAt,
      })
      .returning();
    return newRating;
  }

  async getRatingsForRoute(routeId: number): Promise<RouteRating[]> {
    return await db.select().from(routeRatings).where(eq(routeRatings.routeId, routeId));
  }

  async getUserRatingForRoute(routeId: number, userId: number): Promise<RouteRating | undefined> {
    const [rating] = await db.select().from(routeRatings)
      .where(eq(routeRatings.routeId, routeId))
      .where(eq(routeRatings.userId, userId));
    return rating || undefined;
  }

  async getAverageRatingForRoute(routeId: number): Promise<{ averageQuality: number; averageDifficulty: number; averageSafety: number; totalRatings: number }> {
    const ratings = await this.getRatingsForRoute(routeId);
    if (ratings.length === 0) {
      return { averageQuality: 0, averageDifficulty: 0, averageSafety: 0, totalRatings: 0 };
    }

    const totalQuality = ratings.reduce((sum, r) => sum + r.qualityRating, 0);
    const totalDifficulty = ratings.reduce((sum, r) => sum + r.difficultyRating, 0);
    const totalSafety = ratings.reduce((sum, r) => sum + r.safetyRating, 0);

    return {
      averageQuality: totalQuality / ratings.length,
      averageDifficulty: totalDifficulty / ratings.length,
      averageSafety: totalSafety / ratings.length,
      totalRatings: ratings.length,
    };
  }

  async createCommunityRoute(insertRoute: InsertCommunityRoute): Promise<CommunityRoute> {
    const [route] = await db
      .insert(communityRoutes)
      .values(insertRoute)
      .returning();
    return route;
  }

  async getAllCommunityRoutes(): Promise<CommunityRoute[]> {
    return await db.select().from(communityRoutes).orderBy(desc(communityRoutes.id));
  }

  async getCommunityRouteById(id: number): Promise<CommunityRoute | undefined> {
    const [route] = await db.select().from(communityRoutes).where(eq(communityRoutes.id, id));
    return route || undefined;
  }
}

export const storage = new MemStorage();
