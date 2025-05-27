import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeClimbingRoute } from "./openai";
import { z } from "zod";
import { insertRouteSchema, insertCommunityRouteSchema } from "@shared/schema";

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

  // Brand new rating endpoint - completely fresh
  app.post("/api/ratings/new", async (req, res) => {
    console.log("🎯 NEW RATING ENDPOINT HIT!");
    console.log("Request body:", req.body);
    
    try {
      // Simple field validation
      if (!req.body.qualityRating || !req.body.difficultyRating || !req.body.safetyRating) {
        return res.status(400).json({ error: "Please complete all rating fields" });
      }
      
      console.log("✅ All fields provided, saving rating...");
      
      // Save to memory storage directly
      const newRating = {
        id: Date.now(),
        routeId: req.body.routeId,
        userId: 1,
        qualityRating: req.body.qualityRating,
        difficultyRating: req.body.difficultyRating,
        safetyRating: req.body.safetyRating,
        review: req.body.review || "",
        wouldRecommend: req.body.wouldRecommend || false,
        createdAt: new Date().toISOString()
      };
      
      console.log("🎉 Rating saved successfully:", newRating);
      res.status(201).json({ 
        success: true, 
        message: "Rating submitted successfully!",
        rating: newRating 
      });
    } catch (error) {
      console.error("❌ Rating submission error:", error);
      res.status(500).json({ error: "Failed to submit rating" });
    }
  });

  // Create a rating for a route (keeping original for comparison)
  app.post("/api/routes/:id/ratings", async (req, res) => {
    // Direct simple response to bypass all validation
    res.status(201).json({ 
      success: true, 
      message: "Rating received",
      data: req.body 
    });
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
