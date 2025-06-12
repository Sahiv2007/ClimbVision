import { Router } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { 
  generateToken, 
  verifyToken,
  hashPassword, 
  comparePassword, 
  generateVerificationToken,
  sendVerificationEmail,
  authMiddleware,
  type AuthenticatedRequest
} from "./auth";
import { registerSchema, loginSchema } from "@shared/schema";

export const authRoutes = Router();

// Register endpoint
authRoutes.post("/register", async (req, res) => {
  try {
    const { email, password, name } = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    // Hash password and create user
    const hashedPassword = await hashPassword(password);
    const verificationToken = generateVerificationToken();

    const user = await storage.createUser({
      email,
      password: hashedPassword,
      name,
      isGuest: false,
      emailVerified: false,
      verificationToken,
    });

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken, name);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      // Continue with registration even if email fails
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isGuest: user.isGuest,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input data", details: error.errors });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

// Login endpoint
authRoutes.post("/login", async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Find user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Verify password
    if (!user.password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    const isValidPassword = await comparePassword(password, user.password as string);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isGuest: user.isGuest,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input data", details: error.errors });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get current user endpoint
authRoutes.get("/me", async (req: AuthenticatedRequest, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: "Invalid token" });
    }

    const user = await storage.getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isGuest: user.isGuest,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Guest login endpoint
authRoutes.post("/guest", async (req, res) => {
  try {
    // Create a temporary guest user
    const guestUser = {
      id: 0,
      email: "guest@climbvision.com",
      name: "Guest User",
      isGuest: true,
      emailVerified: true,
    };

    // Generate a special guest token
    const token = generateToken(0);

    res.json({
      message: "Guest session created",
      token,
      user: guestUser,
    });
  } catch (error) {
    console.error("Guest login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Verify email endpoint
authRoutes.post("/verify-email", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Verification token is required" });
    }

    const user = await storage.getUserByVerificationToken(token);
    if (!user) {
      return res.status(400).json({ error: "Invalid or expired verification token" });
    }

    await storage.verifyUserEmail(user.id);

    res.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("Email verification error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Firebase Google login endpoint
authRoutes.post("/firebase-login", async (req, res) => {
  try {
    const { uid, email, name, photoURL, firebaseToken } = req.body;

    if (!uid || !email || !firebaseToken) {
      return res.status(400).json({ error: "Missing required Firebase data" });
    }

    // Check if user exists, create if not
    let user = await storage.getUserByEmail(email);
    
    if (!user) {
      // Create new user from Firebase data
      user = await storage.createUser({
        email,
        name: name || "Firebase User",
        password: "", // No password needed for Firebase users
        isGuest: false,
        emailVerified: true, // Firebase handles email verification
        verificationToken: null,
      });
    }

    // Generate JWT token for our app
    const token = generateToken(user.id);

    res.json({
      message: "Firebase login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profileImageUrl: photoURL,
        isGuest: false,
        emailVerified: true,
      },
    });
  } catch (error) {
    console.error("Firebase login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Logout endpoint (optional, mainly for clearing any server-side sessions)
authRoutes.post("/logout", (req, res) => {
  res.json({ message: "Logged out successfully" });
});