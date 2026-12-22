import path from "path";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import {
  users,
  climbingRoutes,
  routeRatings,
  communityRoutes,
  climbingSessions,
  userStats,
  climbingGoals,
  type User,
  type ClimbingRoute,
  type InsertRoute,
  type RouteRating,
  type InsertRating,
  type CommunityRoute,
  type InsertCommunityRoute,
  type ClimbingSession,
  type InsertClimbingSession,
  type UserStats,
  type ClimbingGoal,
  type InsertClimbingGoal,
} from "@shared/schema";
import { getDb } from "./db";
import { SAMPLE_ROUTES } from "./sampleRoutes";
import { type IStorage, isHigherGrade, pickProfileFields } from "./storageTypes";

const ROUTE_LIST_LIMIT = 200; // routes embed base64 images, so never return an unbounded list

export class DatabaseStorage implements IStorage {
  private get db() {
    return getDb();
  }

  /** Apply pending migrations (./migrations, relative to the working dir) and seed starter routes once. */
  async init(): Promise<void> {
    await migrate(this.db, { migrationsFolder: path.resolve(process.cwd(), "migrations") });
    // A Postgres advisory lock stops two instances starting at once from both seeding.
    await this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(727001)`);
      const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(climbingRoutes);
      if (count === 0) await tx.insert(climbingRoutes).values(SAMPLE_ROUTES);
    });
  }

  // ---- Users ----

  async getUser(id: number) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }
  getUserById(id: number) {
    return this.getUser(id);
  }
  async getUserByUsername(username: string) {
    const [user] = await this.db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUserByEmail(email: string) {
    const [user] = await this.db.select().from(users).where(sql`lower(${users.email}) = ${email.toLowerCase()}`);
    return user;
  }
  async getUserByVerificationToken(token: string) {
    const [user] = await this.db.select().from(users).where(eq(users.verificationToken, token));
    return user;
  }
  async getUserByResetToken(token: string) {
    const [user] = await this.db.select().from(users).where(eq(users.resetPasswordToken, token));
    return user;
  }

  async createUser(userData: any): Promise<User> {
    const [user] = await this.db
      .insert(users)
      .values({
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
        isGuest: userData.isGuest || false,
      })
      .returning();
    return user;
  }

  async verifyUserEmail(userId: number) {
    await this.db
      .update(users)
      .set({ emailVerified: true, verificationToken: null, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async setPasswordResetToken(userId: number, token: string, expires: Date) {
    await this.db
      .update(users)
      .set({ resetPasswordToken: token, resetPasswordExpires: expires, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async resetUserPassword(userId: number, hashedPassword: string) {
    await this.db
      .update(users)
      .set({ password: hashedPassword, resetPasswordToken: null, resetPasswordExpires: null, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async updateUserProfile(userId: number, profileData: Record<string, unknown>): Promise<User> {
    const [user] = await this.db
      .update(users)
      .set({ ...pickProfileFields(profileData), updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    if (!user) throw new Error("User not found");
    return user;
  }

  // ---- Routes ----

  async createRoute(route: InsertRoute): Promise<ClimbingRoute> {
    const [created] = await this.db.insert(climbingRoutes).values(route).returning();
    return created;
  }
  async getRouteById(id: number) {
    const [route] = await this.db.select().from(climbingRoutes).where(eq(climbingRoutes.id, id));
    return route;
  }
  getAllRoutes(): Promise<ClimbingRoute[]> {
    return this.db.select().from(climbingRoutes).orderBy(desc(climbingRoutes.id)).limit(ROUTE_LIST_LIMIT);
  }
  async getPopularRoutes() {
    // Distances are placeholder values (no real geo data yet), matching the previous behaviour.
    const rows = await this.db.select().from(climbingRoutes).orderBy(desc(climbingRoutes.id)).limit(ROUTE_LIST_LIMIT);
    return rows
      .map((route) => ({ ...route, distance: Math.round(Math.random() * 10 * 10) / 10 }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
  }
  async deleteRoute(id: number) {
    const deleted = await this.db.delete(climbingRoutes).where(eq(climbingRoutes.id, id)).returning({ id: climbingRoutes.id });
    return deleted.length > 0;
  }
  async updateRouteName(id: number, name: string): Promise<ClimbingRoute> {
    const [route] = await this.db.update(climbingRoutes).set({ name }).where(eq(climbingRoutes.id, id)).returning();
    if (!route) throw new Error("Route not found");
    return route;
  }

  // ---- Ratings ----

  async createRating(rating: InsertRating): Promise<RouteRating> {
    const [created] = await this.db
      .insert(routeRatings)
      .values({ ...rating, review: rating.review || "", createdAt: new Date().toISOString() })
      .returning();
    return created;
  }
  getRatingsForRoute(routeId: number) {
    return this.db.select().from(routeRatings).where(eq(routeRatings.routeId, routeId)).orderBy(desc(routeRatings.id));
  }
  async getUserRatingForRoute(routeId: number, userId: number) {
    const [rating] = await this.db
      .select()
      .from(routeRatings)
      .where(and(eq(routeRatings.routeId, routeId), eq(routeRatings.userId, userId)));
    return rating;
  }
  async getAverageRatingForRoute(routeId: number) {
    const [r] = await this.db
      .select({
        q: sql<number>`coalesce(avg(${routeRatings.qualityRating}), 0)::float`,
        d: sql<number>`coalesce(avg(${routeRatings.difficultyRating}), 0)::float`,
        s: sql<number>`coalesce(avg(${routeRatings.safetyRating}), 0)::float`,
        n: sql<number>`count(*)::int`,
      })
      .from(routeRatings)
      .where(eq(routeRatings.routeId, routeId));
    const round = (x: number) => Math.round(x * 10) / 10;
    return { averageQuality: round(r.q), averageDifficulty: round(r.d), averageSafety: round(r.s), totalRatings: r.n };
  }

  // ---- Community routes ----

  async createCommunityRoute(route: InsertCommunityRoute): Promise<CommunityRoute> {
    const [created] = await this.db
      .insert(communityRoutes)
      .values({ ...route, createdAt: new Date().toISOString() })
      .returning();
    return created;
  }
  getAllCommunityRoutes() {
    return this.db.select().from(communityRoutes).orderBy(desc(communityRoutes.id));
  }
  async getCommunityRouteById(id: number) {
    const [route] = await this.db.select().from(communityRoutes).where(eq(communityRoutes.id, id));
    return route;
  }

  // ---- Sessions & stats ----

  async createClimbingSession(data: InsertClimbingSession): Promise<ClimbingSession> {
    // Session + stats update succeed or fail together.
    return this.db.transaction(async (tx) => {
      const [session] = await tx.insert(climbingSessions).values(data).returning();

      await tx.insert(userStats).values({ userId: session.userId }).onConflictDoNothing();
      const [current] = await tx.select().from(userStats).where(eq(userStats.userId, session.userId)).for("update");

      await tx
        .update(userStats)
        .set({
          totalSessions: current.totalSessions + 1,
          totalRoutes: current.totalRoutes + (session.completed ? 1 : 0),
          totalClimbingTime: current.totalClimbingTime + (session.duration || 0),
          favoriteRouteType: session.routeType,
          highestGrade: isHigherGrade(session.difficulty, current.highestGrade) ? session.difficulty : current.highestGrade,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, session.userId));
      return session;
    });
  }
  getUserClimbingSessions(userId: number) {
    return this.db
      .select()
      .from(climbingSessions)
      .where(eq(climbingSessions.userId, userId))
      .orderBy(desc(climbingSessions.sessionDate))
      .limit(500);
  }
  async getUserStats(userId: number) {
    const [stats] = await this.db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats;
  }
  async updateUserStats(userId: number, stats: Partial<UserStats>): Promise<UserStats> {
    const { id: _id, userId: _uid, ...fields } = stats;
    const [row] = await this.db
      .insert(userStats)
      .values({ ...fields, userId })
      .onConflictDoUpdate({ target: userStats.userId, set: { ...fields, updatedAt: new Date() } })
      .returning();
    return row;
  }

  // ---- Goals ----

  async createClimbingGoal(goal: InsertClimbingGoal): Promise<ClimbingGoal> {
    const [created] = await this.db.insert(climbingGoals).values(goal).returning();
    return created;
  }
  getUserGoals(userId: number) {
    return this.db
      .select()
      .from(climbingGoals)
      .where(eq(climbingGoals.userId, userId))
      .orderBy(desc(climbingGoals.createdAt), asc(climbingGoals.id))
      .limit(500);
  }
  async updateGoalProgress(goalId: number, progress: number): Promise<ClimbingGoal> {
    const [goal] = await this.db
      .update(climbingGoals)
      .set({
        currentProgress: progress,
        completed: sql`case when ${climbingGoals.targetCount} is not null then ${progress} >= ${climbingGoals.targetCount} else false end`,
      })
      .where(eq(climbingGoals.id, goalId))
      .returning();
    if (!goal) throw new Error("Goal not found");
    return goal;
  }
}
