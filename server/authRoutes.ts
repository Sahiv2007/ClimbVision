import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { 
  hashPassword, 
  comparePassword, 
  generateToken, 
  generateVerificationToken,
  sendVerificationEmail,
  sendPasswordResetEmail,
  AuthenticatedRequest
} from './auth';
import { 
  registerSchema, 
  loginSchema, 
  verifyEmailSchema, 
  resetPasswordSchema,
  confirmResetSchema
} from '../shared/schema';
import { storage } from './storage';

const router = Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: { error: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 emails per hour
  message: { error: 'Too many email requests, please try again later.' },
});

// Register endpoint
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { email, password, name } = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password and generate verification token
    const hashedPassword = await hashPassword(password);
    const verificationToken = generateVerificationToken();

    // Create user
    const user = await storage.createUser({
      email,
      password: hashedPassword,
      name,
      username: email.split('@')[0], // Default username from email
      emailVerified: false,
      verificationToken,
      isGuest: false,
      profileImageUrl: null,
      location: null,
      city: null,
      address: null,
      latitude: null,
      longitude: null,
      preferredGym: null,
      experience: 'Beginner',
      favoriteClimbingType: 'Bouldering',
      googleId: null,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken, name);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Continue with registration even if email fails
    }

    // Generate token for immediate login
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Registration successful. Please check your email to verify your account.',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
        isGuest: false,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Find user
    const user = await storage.getUserByEmail(email);
    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
        isGuest: false,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Login failed' });
  }
});

// Guest login endpoint
router.post('/guest', async (req, res) => {
  try {
    const guestEmail = `guest_${Date.now()}@climbing-app.local`;
    
    // Create guest user
    const user = await storage.createUser({
      email: guestEmail,
      name: 'Guest User',
      username: `guest_${Date.now()}`,
      password: null,
      emailVerified: true, // Guests are automatically "verified"
      verificationToken: null,
      isGuest: true,
      profileImageUrl: null,
      location: null,
      city: null,
      address: null,
      latitude: null,
      longitude: null,
      preferredGym: null,
      experience: 'Beginner',
      favoriteClimbingType: 'Bouldering',
      googleId: null,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Guest session created',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: true,
        isGuest: true,
      },
    });
  } catch (error: any) {
    console.error('Guest login error:', error);
    res.status(500).json({ error: 'Failed to create guest session' });
  }
});

// Verify email endpoint
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = verifyEmailSchema.parse(req.body);

    const user = await storage.verifyUserEmail(token);
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    res.json({
      message: 'Email verified successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: true,
        isGuest: false,
      },
    });
  } catch (error: any) {
    console.error('Email verification error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Email verification failed' });
  }
});

// Request password reset
router.post('/forgot-password', emailLimiter, async (req, res) => {
  try {
    const { email } = resetPasswordSchema.parse(req.body);

    const user = await storage.getUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    }

    const resetToken = generateVerificationToken();
    await storage.setPasswordResetToken(email, resetToken);

    try {
      await sendPasswordResetEmail(email, resetToken);
    } catch (emailError) {
      console.error('Failed to send reset email:', emailError);
      return res.status(500).json({ error: 'Failed to send reset email' });
    }

    res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
  } catch (error: any) {
    console.error('Password reset request error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Password reset request failed' });
  }
});

// Reset password
router.post('/reset-password', authLimiter, async (req, res) => {
  try {
    const { token, password } = confirmResetSchema.parse(req.body);

    const hashedPassword = await hashPassword(password);
    const success = await storage.resetPassword(token, hashedPassword);

    if (!success) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    res.json({ message: 'Password reset successful' });
  } catch (error: any) {
    console.error('Password reset error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Password reset failed' });
  }
});

// Get current user
router.get('/me', async (req: AuthenticatedRequest, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '') || req.cookies?.token;
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = require('./auth').verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        emailVerified: user.emailVerified,
        isGuest: user.isGuest,
        profileImageUrl: user.profileImageUrl,
        location: user.location,
        city: user.city,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user information' });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

export default router;