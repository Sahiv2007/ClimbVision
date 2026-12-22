import { pgTable, text, serial, integer, boolean, jsonb, timestamp, real, unique, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  username: text("username").unique(),
  password: text("password"), // Optional for OAuth users
  firstName: text("first_name"),
  lastName: text("last_name"),
  nickname: text("nickname"),
  name: text("name"), // Keep for backwards compatibility
  profileImageUrl: text("profile_image_url"),
  location: text("location"), // Zip/postal code
  city: text("city"),
  address: text("address"), // Full address
  latitude: text("latitude"), // Latitude coordinate 
  longitude: text("longitude"), // Longitude coordinate
  preferredGym: text("preferred_gym"),
  experience: text("experience").default("Beginner"),
  favoriteClimbingType: text("favorite_climbing_type").default("Bouldering"),
  // Auth fields
  googleId: text("google_id").unique(),
  emailVerified: boolean("email_verified").default(false),
  verificationToken: text("verification_token"),
  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpires: timestamp("reset_password_expires"),
  isGuest: boolean("is_guest").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Auth-related schemas
export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const confirmResetSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  username: true,
  password: true,
  name: true,
  location: true,
  city: true,
  preferredGym: true,
  experience: true,
  favoriteClimbingType: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Define ClimbingHold type
export const holdTypeEnum = z.enum(["start", "regular", "crux", "finish"]);
export type HoldType = z.infer<typeof holdTypeEnum>;

export const confidenceLevelEnum = z.enum(["low", "medium", "high"]);
export type ConfidenceLevel = z.infer<typeof confidenceLevelEnum>;

export const climbingHoldSchema = z.object({
  id: z.number(),
  type: holdTypeEnum,
  x: z.number(), // percentage position X (0 = left edge)
  y: z.number(), // percentage position Y (0 = top edge)
  confidence: confidenceLevelEnum.optional(), // how sure the model is that this hold exists here
});
export type ClimbingHold = z.infer<typeof climbingHoldSchema>;

// Define ClimbingRoute type
export const difficultyGradeTypeEnum = z.enum(["V", "YDS", "French"]);
export type DifficultyGradeType = z.infer<typeof difficultyGradeTypeEnum>;

export const climbingRoutes = pgTable("climbing_routes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  image: text("image").notNull(), // Base64 encoded image
  difficulty: text("difficulty").notNull(),
  gradeType: text("grade_type").notNull(),
  routeType: text("route_type").notNull(),
  cruxDescription: text("crux_description"),
  techniques: jsonb("techniques").$type<string[]>(),
  holds: jsonb("holds").$type<ClimbingHold[]>(),
  createdAt: text("created_at").notNull(), // ISO string
});

export const insertRouteSchema = createInsertSchema(climbingRoutes)
  .omit({ id: true })
  .extend({
    techniques: z.array(z.string()),
    holds: z.array(climbingHoldSchema),
  });

export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type ClimbingRoute = typeof climbingRoutes.$inferSelect;

// AI Analysis response schema
export const betaMoveSchema = z.object({
  moveNumber: z.number(),
  description: z.string(),
  handPositions: z.array(z.number()), // hold IDs for hand positions
  footPositions: z.array(z.string()), // descriptions of foot placements
  technique: z.string(),
  difficulty: z.enum(["easy", "moderate", "hard", "crux"]),
  tip: z.string()
});

export type BetaMove = z.infer<typeof betaMoveSchema>;

export const analysisResponseSchema = z.object({
  difficulty: z.string(),
  gradeType: difficultyGradeTypeEnum,
  routeType: z.string(),
  cruxDescription: z.string(),
  techniques: z.array(z.string()),
  holds: z.array(climbingHoldSchema),
  betaSequence: z.array(betaMoveSchema).optional(),
  routeDescription: z.string().optional(), // which route was analyzed, e.g. "the green holds on the left"
  gradeConfidence: confidenceLevelEnum.optional(),
  warnings: z.array(z.string()).optional(), // things the user should double-check
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;

// Route ratings and reviews
export const routeRatings = pgTable("route_ratings", {
  id: serial("id").primaryKey(),
  routeId: integer("route_id").references(() => climbingRoutes.id),
  userId: integer("user_id").references(() => users.id),
  qualityRating: integer("quality_rating").notNull(), // 1-5 stars for route quality
  difficultyRating: integer("difficulty_rating").notNull(), // 1-5 scale (1=easier than grade, 5=harder)
  safetyRating: integer("safety_rating").notNull(), // 1-5 stars for safety
  review: text("review"), // Optional text review
  wouldRecommend: boolean("would_recommend").notNull(),
  createdAt: text("created_at").notNull(), // ISO string
}, (t) => [
  // One rating per user per route, enforced by the database (the route's pre-check alone is racy).
  unique("route_ratings_route_user_unique").on(t.routeId, t.userId),
]);

export const insertRatingSchema = z.object({
  routeId: z.number(),
  userId: z.number(),
  qualityRating: z.number().min(1).max(5),
  difficultyRating: z.number().min(1).max(5),
  safetyRating: z.number().min(1).max(5),
  review: z.string().optional(),
  wouldRecommend: z.boolean(),
});

export type InsertRating = z.infer<typeof insertRatingSchema>;
export type RouteRating = typeof routeRatings.$inferSelect;

// Community route suggestions
export const communityRoutes = pgTable("community_routes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(),
  routeType: text("route_type").notNull(),
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  submittedBy: integer("submitted_by").references(() => users.id),
  averageRating: text("average_rating"), // Calculated average
  totalRatings: integer("total_ratings").default(0),
  createdAt: text("created_at").notNull(),
});

export const insertCommunityRouteSchema = createInsertSchema(communityRoutes)
  .omit({ id: true, averageRating: true, totalRatings: true });

export type InsertCommunityRoute = z.infer<typeof insertCommunityRouteSchema>;
export type CommunityRoute = typeof communityRoutes.$inferSelect;

// Climbing sessions to track user's climbing history
export const climbingSessions = pgTable("climbing_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  routeId: integer("route_id"), // Reference to climbing route (optional for gym sessions)
  routeName: text("route_name").notNull(), // Name of route climbed
  difficulty: text("difficulty").notNull(), // Grade attempted/completed
  routeType: text("route_type").notNull(), // Bouldering, Sport, Trad, etc.
  completed: boolean("completed").notNull().default(false), // Did they complete the route?
  attempts: integer("attempts").notNull().default(1), // Number of attempts
  location: text("location"), // Gym name or outdoor location
  notes: text("notes"), // Personal notes about the session
  sessionDate: timestamp("session_date").notNull().defaultNow(),
  duration: integer("duration"), // Session duration in minutes
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("climbing_sessions_user_idx").on(t.userId)]);

export const insertClimbingSessionSchema = createInsertSchema(climbingSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertClimbingSession = z.infer<typeof insertClimbingSessionSchema>;
export type ClimbingSession = typeof climbingSessions.$inferSelect;

// User climbing statistics and achievements
export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  totalSessions: integer("total_sessions").notNull().default(0),
  totalRoutes: integer("total_routes").notNull().default(0),
  highestGrade: text("highest_grade"), // Highest grade completed
  favoriteRouteType: text("favorite_route_type"),
  totalClimbingTime: integer("total_climbing_time").notNull().default(0), // In minutes
  currentStreak: integer("current_streak").notNull().default(0), // Days of consecutive climbing
  longestStreak: integer("longest_streak").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  updatedAt: true,
});

export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;
export type UserStats = typeof userStats.$inferSelect;

// Personal route goals and targets
export const climbingGoals = pgTable("climbing_goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  goalType: text("goal_type").notNull(), // "grade", "route_count", "consistency", etc.
  targetGrade: text("target_grade"), // Target grade to achieve
  targetCount: integer("target_count"), // Number of routes to complete
  currentProgress: integer("current_progress").notNull().default(0),
  deadline: timestamp("deadline"),
  completed: boolean("completed").notNull().default(false),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("climbing_goals_user_idx").on(t.userId)]);

export const insertClimbingGoalSchema = createInsertSchema(climbingGoals).omit({
  id: true,
  createdAt: true,
});

export type InsertClimbingGoal = z.infer<typeof insertClimbingGoalSchema>;
export type ClimbingGoal = typeof climbingGoals.$inferSelect;
