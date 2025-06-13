import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeClimbingRoute, generateClimbingAnswer } from "./openai";
import { verifyToken } from "./auth";
import { z } from "zod";
import { insertRouteSchema, insertCommunityRouteSchema, insertClimbingSessionSchema, insertClimbingGoalSchema } from "@shared/schema";
import { authRoutes } from "./authRoutes";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.use('/api/auth', authRoutes);
  // PRIORITY: Rating endpoint FIRST to avoid middleware conflicts
  app.post("/api/ratings/new", (req, res) => {
    console.log("🎯 NEW RATING ENDPOINT HIT!");
    console.log("Request body:", req.body);
    
    res.json({ 
      success: true, 
      message: "Rating submitted successfully!" 
    });
    console.log("🎉 Response sent!");
  });

  // Q&A endpoint using OpenAI
  app.post("/api/qa/ask", async (req, res) => {
    try {
      const { question } = req.body;
      
      if (!question) {
        return res.status(400).json({ message: "Question is required" });
      }

      const answer = await generateClimbingAnswer(question);
      return res.json({ answer });
    } catch (error) {
      console.error("Q&A error:", error);
      
      // Provide helpful message when AI service is unavailable
      const helpfulMessage = `I'm currently unable to connect to the AI service to answer your question: "${req.body.question}"\n\nTo enable the AI-powered Q&A feature, please provide a valid OpenAI API key. This will allow me to give you expert climbing advice on techniques, training, safety, and app usage.\n\nIn the meantime, you can:\n• Check the Library tab for saved route analyses\n• Browse Routes to discover climbing locations\n• Use the Camera to analyze new climbing routes`;
      
      return res.json({ answer: helpfulMessage });
    }
  });

  // Climbing history endpoints
  app.post("/api/sessions", async (req, res) => {
    try {
      // Convert sessionDate string to Date if provided
      const requestData = { 
        ...req.body,
        sessionDate: req.body.sessionDate ? new Date(req.body.sessionDate) : new Date()
      };
      const validatedData = insertClimbingSessionSchema.parse(requestData);
      const session = await storage.createClimbingSession(validatedData);
      res.json(session);
    } catch (error: any) {
      console.error("Create session error:", error);
      res.status(400).json({ error: error.message || "Failed to create session" });
    }
  });

  app.get("/api/sessions/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const sessions = await storage.getUserClimbingSessions(userId);
      res.json(sessions);
    } catch (error: any) {
      console.error("Get sessions error:", error);
      res.status(500).json({ error: "Failed to retrieve sessions" });
    }
  });

  app.get("/api/stats/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const stats = await storage.getUserStats(userId);
      res.json(stats || null);
    } catch (error: any) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to retrieve stats" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      // Convert deadline string to Date if provided
      const requestData = { 
        ...req.body,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null
      };
      const validatedData = insertClimbingGoalSchema.parse(requestData);
      const goal = await storage.createClimbingGoal(validatedData);
      res.json(goal);
    } catch (error: any) {
      console.error("Create goal error:", error);
      res.status(400).json({ error: error.message || "Failed to create goal" });
    }
  });

  app.get("/api/goals/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const goals = await storage.getUserGoals(userId);
      res.json(goals);
    } catch (error: any) {
      console.error("Get goals error:", error);
      res.status(500).json({ error: "Failed to retrieve goals" });
    }
  });

  app.patch("/api/goals/:goalId/progress", async (req, res) => {
    try {
      const goalId = parseInt(req.params.goalId);
      const { progress } = req.body;
      const updatedGoal = await storage.updateGoalProgress(goalId, progress);
      res.json(updatedGoal);
    } catch (error: any) {
      console.error("Update goal progress error:", error);
      res.status(400).json({ error: error.message || "Failed to update goal progress" });
    }
  });

  // Debug all POST requests
  app.use((req, res, next) => {
    if (req.method === 'POST') {
      console.log(`🔍 POST request detected: ${req.url}`);
    }
    next();
  });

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

  // User profile endpoints
  app.get("/api/user/profile", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }
      
      const user = await storage.getUser(decoded.userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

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

  app.patch("/api/user/profile", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }

      const user = await storage.getUser(decoded.userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update user profile fields
      const updatedUser = await storage.updateUserProfile(decoded.userId, req.body);
      
      res.json({
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Sessions endpoint
  app.get("/api/sessions", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }
      
      const sessions = await storage.getUserClimbingSessions(decoded.userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }

      const sessionData = {
        userId: decoded.userId,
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
      };

      const session = await storage.createClimbingSession(sessionData);
      res.json(session);
    } catch (error: any) {
      console.error("Error creating session:", error);
      res.status(400).json({ error: error.message || "Failed to create session" });
    }
  });

  // Stats endpoint
  app.get("/api/stats", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }
      
      const stats = await storage.getUserStats(decoded.userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Goals endpoints
  app.get("/api/goals", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }
      
      const goals = await storage.getUserGoals(decoded.userId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: "No token provided" });
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Invalid token" });
      }

      const goalData = {
        userId: decoded.userId,
        description: req.body.description || "",
        goalType: req.body.goalType || "Grade",
        targetGrade: req.body.targetGrade || null,
        targetCount: req.body.targetCount || null,
        currentProgress: req.body.currentProgress || 0,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null,
        completed: req.body.completed !== undefined ? req.body.completed : false,
      };

      const goal = await storage.createClimbingGoal(goalData);
      res.json(goal);
    } catch (error: any) {
      console.error("Error creating goal:", error);
      res.status(400).json({ error: error.message || "Failed to create goal" });
    }
  });

  // API route to update route name
  app.patch("/api/routes/:id", async (req, res) => {
    try {
      const routeId = parseInt(req.params.id);
      const { name } = req.body;
      
      if (!name || typeof name !== 'string') {
        return res.status(400).json({ message: "Valid route name is required" });
      }
      
      const route = await storage.getRouteById(routeId);
      if (!route) {
        return res.status(404).json({ message: "Route not found" });
      }
      
      // Update the route name (this would need to be implemented in storage)
      const updatedRoute = { ...route, name };
      // For now, we'll just return the updated route
      // In a real implementation, you'd save it to the database
      
      return res.json(updatedRoute);
    } catch (error) {
      console.error("Error updating route:", error);
      return res.status(500).json({ message: "Failed to update route" });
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
  app.post("/api/ratings/new", (req, res) => {
    console.log("🎯 NEW RATING ENDPOINT HIT!");
    console.log("Request body:", req.body);
    
    // Set proper headers and return JSON
    res.setHeader('Content-Type', 'application/json');
    res.status(200);
    res.end(JSON.stringify({ 
      success: true, 
      message: "Rating submitted successfully!" 
    }));
    console.log("🎉 Response sent!");
  });

  // Create a rating for a route (keeping original for comparison)
  app.post("/api/routes/:id/ratings", async (req, res) => {
    console.log("🚨 OLD ENDPOINT HIT - this should not happen!");
    console.log("Route params:", req.params);
    console.log("Request body:", req.body);
    
    // Return simple success to test
    res.json({ 
      success: true, 
      message: "OLD endpoint working",
      endpoint: "old"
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
      const token = req.header('Authorization')?.replace('Bearer ', '');
      let userId = 1; // Default user ID
      
      if (token) {
        const decoded = verifyToken(token);
        if (decoded) {
          userId = decoded.userId;
        }
      }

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
