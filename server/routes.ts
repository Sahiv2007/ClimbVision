import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeClimbingRoute } from "./openai";
import { z } from "zod";
import { insertRouteSchema, insertRatingSchema, insertCommunityRouteSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // API route to analyze a climbing route image
  app.post("/api/analyze", async (req, res) => {
    try {
      const { image } = req.body;
      
      if (!image) {
        return res.status(400).json({ message: "Image data is required" });
      }
      
      const analysisResult = await analyzeClimbingRoute(image);
      return res.json(analysisResult);
    } catch (error) {
      console.error("Error analyzing image:", error);
      return res.status(500).json({ message: "Failed to analyze climbing route" });
    }
  });

  // API route to save a climbing route
  app.post("/api/routes", async (req, res) => {
    try {
      const routeData = insertRouteSchema.parse(req.body);
      const newRoute = await storage.createRoute(routeData);
      return res.status(201).json(newRoute);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid route data", errors: error.errors });
      }
      return res.status(500).json({ message: "Failed to save route" });
    }
  });

  // API route to get all saved routes
  app.get("/api/routes", async (req, res) => {
    try {
      const routes = await storage.getAllRoutes();
      return res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      return res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  // API route to get popular routes nearby (mock data for now)
  app.get("/api/routes/popular", async (req, res) => {
    try {
      const routes = await storage.getPopularRoutes();
      return res.json(routes);
    } catch (error) {
      console.error("Error fetching popular routes:", error);
      return res.status(500).json({ message: "Failed to fetch popular routes" });
    }
  });

  // API route to get a specific route by ID
  app.get("/api/routes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid route ID" });
      }
      
      const route = await storage.getRouteById(id);
      if (!route) {
        return res.status(404).json({ message: "Route not found" });
      }
      
      return res.json(route);
    } catch (error) {
      console.error("Error fetching route:", error);
      return res.status(500).json({ message: "Failed to fetch route" });
    }
  });

  // Create a rating for a route
  app.post("/api/routes/:id/ratings", async (req, res) => {
    try {
      console.log("STEP 1: Starting rating creation");
      const routeId = parseInt(req.params.id);
      const userId = req.user?.id || 1; // Default to user 1 for now
      
      console.log("STEP 2: Checking existing rating");
      // Check if user already rated this route
      const existingRating = await storage.getUserRatingForRoute(routeId, userId);
      if (existingRating) {
        return res.status(400).json({ error: "You have already rated this route" });
      }

      console.log("STEP 3: Validating fields", req.body);
      // Check if all required fields are provided
      const { qualityRating, difficultyRating, safetyRating, wouldRecommend } = req.body;
      
      if (!qualityRating || !difficultyRating || !safetyRating || wouldRecommend === undefined) {
        return res.status(400).json({ error: "Please fill in all required fields" });
      }

      console.log("STEP 4: About to call storage.createRating");
      // Direct storage insertion without validation
      const rating = await storage.createRating({
        routeId,
        userId,
        qualityRating,
        difficultyRating,
        safetyRating,
        review: req.body.review || "",
        wouldRecommend,
        createdAt: new Date().toISOString(),
      });
      console.log("STEP 5: Rating created successfully", rating);
      res.status(201).json(rating);
    } catch (error) {
      console.error("Error creating rating:", error);
      res.status(500).json({ error: "Failed to create rating" });
    }
  });

  // Get ratings for a route
  app.get("/api/routes/:id/ratings", async (req, res) => {
    try {
      const routeId = parseInt(req.params.id);
      const ratings = await storage.getRatingsForRoute(routeId);
      const averages = await storage.getAverageRatingForRoute(routeId);
      
      res.json({
        ratings,
        averages
      });
    } catch (error) {
      console.error("Error fetching ratings:", error);
      res.status(500).json({ error: "Failed to fetch ratings" });
    }
  });

  // Get community routes
  app.get("/api/community-routes", async (req, res) => {
    try {
      const routes = await storage.getAllCommunityRoutes();
      res.json(routes);
    } catch (error) {
      console.error("Error fetching community routes:", error);
      res.status(500).json({ error: "Failed to fetch community routes" });
    }
  });

  // Create a community route
  app.post("/api/community-routes", async (req, res) => {
    try {
      const userId = req.user?.id || 1; // Default to user 1 for now

      const routeData = insertCommunityRouteSchema.parse({
        ...req.body,
        submittedBy: userId,
      });

      const route = await storage.createCommunityRoute(routeData);
      res.status(201).json(route);
    } catch (error) {
      console.error("Error creating community route:", error);
      res.status(500).json({ error: "Failed to create community route" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
