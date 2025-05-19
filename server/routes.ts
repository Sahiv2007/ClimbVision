import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeClimbingRoute } from "./openai";
import { z } from "zod";
import { insertRouteSchema } from "@shared/schema";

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

  const httpServer = createServer(app);
  return httpServer;
}
