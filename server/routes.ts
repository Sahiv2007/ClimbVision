import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { storage } from "./storage";
import { generateClimbingAnswer, detectImageMime } from "./openai";
import { analyzeClimbingRoute, AnalyzerError, cleanRouteHint } from "./analyzer";
import { authMiddleware, optionalAuth, type AuthenticatedRequest } from "./auth";
import { aiLimiter, aiDailyCap } from "./security";
import {
  insertRouteSchema,
  insertCommunityRouteSchema,
  insertClimbingSessionSchema,
  insertClimbingGoalSchema,
  insertRatingSchema,
} from "@shared/schema";
import { authRoutes } from "./authRoutes";

// Anonymous/guest callers can create library routes; cap it so memory can't be filled.
const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // decoded size of an analysis image
const DATA_URL_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const uid = (req: Request) => (req as AuthenticatedRequest).userId as number;

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/api/auth", authRoutes);

  // ---- AI endpoints (cost money: auth-aware rate limit + global daily cap) ----

  app.post("/api/analyze", optionalAuth, aiLimiter, aiDailyCap, async (req: Request, res: Response) => {
    const { image } = req.body ?? {};
    if (typeof image !== "string" || !DATA_URL_RE.test(image)) {
      return res.status(400).json({ message: "A JPEG, PNG or WebP image (as a base64 data URL) is required" });
    }
    // The label in the data URL can be wrong or spoofed; check the actual bytes.
    if (!detectImageMime(image.slice(image.indexOf(",") + 1))) {
      return res.status(400).json({ message: "The file is not a valid JPEG, PNG or WebP image" });
    }
    if (Math.floor((image.length * 3) / 4) > MAX_IMAGE_BYTES) {
      return res.status(413).json({ message: "Image is too large (max 10 MB)" });
    }
    try {
      return res.json(await analyzeClimbingRoute(image, { routeHint: cleanRouteHint(req.body?.routeHint) }));
    } catch (error) {
      if (error instanceof AnalyzerError && error.kind === "unclear") {
        // Not a server error: the photo itself can't be analyzed. Tell the climber why.
        return res.status(422).json({ message: error.message });
      }
      console.error("Error analyzing image:", error instanceof AnalyzerError ? `${error.kind}: ${error.message}` : error);
      return res.status(502).json({ message: "Failed to analyze climbing route" });
    }
  });

  app.post("/api/qa/ask", optionalAuth, aiLimiter, aiDailyCap, async (req: Request, res: Response) => {
    const { question } = req.body ?? {};
    if (typeof question !== "string" || !question.trim() || question.length > 1000) {
      return res.status(400).json({ message: "A question of 1-1000 characters is required" });
    }
    try {
      return res.json({ answer: await generateClimbingAnswer(question.trim()) });
    } catch (error) {
      console.error("Q&A error:", error);
      return res.status(502).json({ message: "The AI service is currently unavailable. Please try again later." });
    }
  });

  // ---- Analyzed routes (library) ----

  app.post("/api/routes", optionalAuth, writeLimiter, async (req: Request, res: Response) => {
    try {
      const routeData = insertRouteSchema.parse({ ...req.body, userId: (req as AuthenticatedRequest).userId ?? null });
      return res.status(201).json(await storage.createRoute(routeData));
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid route data", errors: error.issues });
      }
      console.error("Error saving route:", error);
      return res.status(500).json({ message: "Failed to save route" });
    }
  });

  app.get("/api/routes", async (_req, res) => {
    try {
      return res.json(await storage.getAllRoutes());
    } catch (error) {
      console.error("Error fetching routes:", error);
      return res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  // Registered before "/api/routes/:id" so "popular" isn't parsed as an id.
  app.get("/api/routes/popular", async (_req, res) => {
    try {
      return res.json(await storage.getPopularRoutes());
    } catch (error) {
      console.error("Error fetching popular routes:", error);
      return res.status(500).json({ message: "Failed to fetch popular routes" });
    }
  });

  app.get("/api/routes/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid route ID" });
    try {
      const route = await storage.getRouteById(id);
      if (!route) return res.status(404).json({ message: "Route not found" });
      return res.json(route);
    } catch (error) {
      console.error("Error fetching route:", error);
      return res.status(500).json({ message: "Failed to fetch route" });
    }
  });

  app.patch("/api/routes/:id", authMiddleware, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { name } = req.body ?? {};
    if (isNaN(id)) return res.status(400).json({ message: "Invalid route ID" });
    if (typeof name !== "string" || !name.trim() || name.length > 100) {
      return res.status(400).json({ message: "A route name of 1-100 characters is required" });
    }
    try {
      const route = await storage.getRouteById(id);
      if (!route) return res.status(404).json({ message: "Route not found" });
      if (route.userId !== uid(req)) return res.status(403).json({ message: "You can only rename your own routes" });
      return res.json(await storage.updateRouteName(id, name.trim()));
    } catch (error) {
      console.error("Error updating route:", error);
      return res.status(500).json({ message: "Failed to update route" });
    }
  });

  // ---- Ratings ----

  app.get("/api/routes/:id/ratings", async (req, res) => {
    const routeId = parseInt(req.params.id, 10);
    if (isNaN(routeId)) return res.status(400).json({ error: "Invalid route ID" });
    try {
      const [ratings, averages] = await Promise.all([
        storage.getRatingsForRoute(routeId),
        storage.getAverageRatingForRoute(routeId),
      ]);
      res.json({ ratings, averages });
    } catch (error) {
      console.error("Error fetching ratings:", error);
      res.status(500).json({ error: "Failed to fetch ratings" });
    }
  });

  app.post("/api/routes/:id/ratings", authMiddleware, async (req, res) => {
    const routeId = parseInt(req.params.id, 10);
    if (isNaN(routeId)) return res.status(400).json({ error: "Invalid route ID" });
    try {
      const parsed = insertRatingSchema.parse({ ...req.body, routeId, userId: uid(req) });
      if (!(await storage.getRouteById(routeId))) return res.status(404).json({ error: "Route not found" });
      if (await storage.getUserRatingForRoute(routeId, parsed.userId)) {
        return res.status(409).json({ error: "You have already rated this route" });
      }
      const rating = await storage.createRating({ ...parsed, review: parsed.review?.slice(0, 2000) });
      res.status(201).json(rating);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ error: "Invalid rating", details: error.issues });
      if ((error as any)?.code === "23505") return res.status(409).json({ error: "You have already rated this route" });
      console.error("Error creating rating:", error);
      res.status(500).json({ error: "Failed to create rating" });
    }
  });

  // ---- Community routes ----

  app.get("/api/community-routes", async (_req, res) => {
    try {
      res.json(await storage.getAllCommunityRoutes());
    } catch (error) {
      console.error("Error fetching community routes:", error);
      res.status(500).json({ error: "Failed to fetch community routes" });
    }
  });

  app.post("/api/community-routes", authMiddleware, writeLimiter, async (req, res) => {
    try {
      const routeData = insertCommunityRouteSchema.parse({ ...req.body, submittedBy: uid(req) });
      res.status(201).json(await storage.createCommunityRoute(routeData));
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ error: "Invalid route data", details: error.issues });
      console.error("Error creating community route:", error);
      res.status(500).json({ error: "Failed to create community route" });
    }
  });

  // ---- Current user's data (identity always comes from the token, never the URL/body) ----

  app.get("/api/user/profile", authMiddleware, async (req, res) => {
    try {
      const user = await storage.getUser(uid(req));
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        nickname: user.nickname,
        name: user.name,
        email: user.email,
        location: user.location,
        city: user.city,
        address: user.address,
        latitude: user.latitude,
        longitude: user.longitude,
        preferredGym: user.preferredGym,
        experience: user.experience,
        favoriteClimbingType: user.favoriteClimbingType,
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.patch("/api/user/profile", authMiddleware, async (req, res) => {
    try {
      const user = await storage.getUser(uid(req));
      if (!user) return res.status(404).json({ error: "User not found" });

      const updated = await storage.updateUserProfile(uid(req), req.body ?? {});
      const { password, verificationToken, resetPasswordToken, resetPasswordExpires, ...safeUser } = updated as any;
      res.json({ message: "Profile updated successfully", user: safeUser });
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/sessions", authMiddleware, async (req, res) => {
    try {
      res.json(await storage.getUserClimbingSessions(uid(req)));
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions", authMiddleware, async (req, res) => {
    try {
      const sessionData = insertClimbingSessionSchema.parse({
        userId: uid(req),
        routeName: req.body.routeName || "",
        difficulty: req.body.difficulty || "",
        routeType: req.body.routeType || "Boulder",
        location: req.body.location || null,
        completed: req.body.completed !== undefined ? req.body.completed : true,
        attempts: req.body.attempts || 1,
        notes: req.body.notes || null,
        duration: req.body.duration || null,
        routeId: req.body.routeId || null,
        sessionDate: req.body.sessionDate ? new Date(req.body.sessionDate) : new Date(),
      });
      res.json(await storage.createClimbingSession(sessionData));
    } catch (error: any) {
      console.error("Error creating session:", error);
      res.status(400).json({ error: error.message || "Failed to create session" });
    }
  });

  app.get("/api/stats", authMiddleware, async (req, res) => {
    try {
      res.json((await storage.getUserStats(uid(req))) ?? null);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/goals", authMiddleware, async (req, res) => {
    try {
      res.json(await storage.getUserGoals(uid(req)));
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", authMiddleware, async (req, res) => {
    try {
      const goalData = insertClimbingGoalSchema.parse({
        userId: uid(req),
        description: req.body.description || "",
        goalType: req.body.goalType || "Grade",
        targetGrade: req.body.targetGrade || null,
        targetCount: req.body.targetCount || null,
        currentProgress: req.body.currentProgress || 0,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null,
        completed: req.body.completed !== undefined ? req.body.completed : false,
      });
      res.json(await storage.createClimbingGoal(goalData));
    } catch (error: any) {
      console.error("Error creating goal:", error);
      res.status(400).json({ error: error.message || "Failed to create goal" });
    }
  });

  return createServer(app);
}
