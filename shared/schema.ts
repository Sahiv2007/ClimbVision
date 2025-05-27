import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  location: text("location"), // Zip/postal code
  city: text("city"),
  address: text("address"), // Full address
  latitude: text("latitude"), // Latitude coordinate 
  longitude: text("longitude"), // Longitude coordinate
  preferredGym: text("preferred_gym"),
  experience: text("experience").default("Beginner"),
  favoriteClimbingType: text("favorite_climbing_type").default("Bouldering"),
});

export const insertUserSchema = createInsertSchema(users).pick({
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

export const climbingHoldSchema = z.object({
  id: z.number(),
  type: holdTypeEnum,
  x: z.number(), // percentage position X
  y: z.number(), // percentage position Y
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
});

export const insertRatingSchema = createInsertSchema(routeRatings)
  .omit({ id: true, createdAt: true })
  .extend({
    qualityRating: z.number().min(1).max(5),
    difficultyRating: z.number().min(1).max(5),
    safetyRating: z.number().min(1).max(5),
    review: z.string().optional(),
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
