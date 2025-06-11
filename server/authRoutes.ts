import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { 
  generateToken, 
  hashPassword, 
  comparePassword, 
  generateVerificationToken,
  sendVerificationEmail,
  sendPasswordResetEmail 
} from './auth';
import { 
  registerSchema, 
  loginSchema, 
  verifyEmailSchema, 
  resetPasswordSchema, 
  confirmResetSchema 
} from '@shared/schema';
import { storage } from './storage';

const router = Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { error: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 email requests per hour
  message: { error: 'Too many email requests, please try again later.' },
});

// Register endpoint
router.post('/register', authLimiter, async (req, res) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    
    // Check if user already exists
    const existingUser = await storage.getUserByEmail(validatedData.email);
    if (existingUser) {
      return res.status(400).json({ 
        error: 'An account with this email already exists.' 
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);
    
    // Generate verification token
    const verificationToken = generateVerificationToken();
    
    // Create user
    const newUser = await storage.createUser({
      email: validatedData.email,
      password: hashedPassword,
      name: validatedData.name,
      emailVerified: false,
      verificationToken,
      isGuest: false,
    });

    // Send verification email
    try {
      await sendVerificationEmail(validatedData.email, verificationToken, validatedData.name);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Don't fail registration if email fails
    }

    res.status(201).json({
      message: 'Account created successfully. Please check your email to verify your account.',
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        emailVerified: newUser.emailVerified,
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: error.errors[0]?.message || 'Invalid input data' 
      });
    }
    
    res.status(500).json({ 
      error: 'Registration failed. Please try again.' 
    });
  }
});

// Login endpoint
router.post('/login', authLimiter, async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    
    // Find user by email
    const user = await storage.getUserByEmail(validatedData.email);
    if (!user || !user.password) {
      return res.status(401).json({ 
        error: 'Invalid email or password.' 
      });
    }

    // Check password
    const isValidPassword = await comparePassword(validatedData.password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid email or password.' 
      });
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return res.status(401).json({ 
        error: 'Please verify your email address before logging in.' 
      });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profileImageUrl: user.profileImageUrl,
        isGuest: user.isGuest,
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: error.errors[0]?.message || 'Invalid input data' 
      });
    }
    
    res.status(500).json({ 
      error: 'Login failed. Please try again.' 
    });
  }
});

// Email verification endpoint
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = verifyEmailSchema.parse(req.body);
    
    const user = await storage.getUserByVerificationToken(token);
    if (!user) {
      return res.status(400).json({ 
        error: 'Invalid or expired verification token.' 
      });
    }

    // Update user as verified
    await storage.verifyUserEmail(user.id);

    res.json({
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (error: any) {
    console.error('Email verification error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: error.errors[0]?.message || 'Invalid input data' 
      });
    }
    
    res.status(500).json({ 
      error: 'Email verification failed. Please try again.' 
    });
  }
});

// Get verification page
router.get('/verify-email', async (req, res) => {
  const { token } = req.query;
  
  if (!token || typeof token !== 'string') {
    return res.status(400).send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h2>Invalid Verification Link</h2>
          <p>The verification link is invalid or missing.</p>
          <a href="/" style="color: #2563eb;">Return to Climb Vision</a>
        </body>
      </html>
    `);
  }

  try {
    const user = await storage.getUserByVerificationToken(token);
    if (!user) {
      return res.status(400).send(`
        <html>
          <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h2>Invalid or Expired Link</h2>
            <p>This verification link is invalid or has expired.</p>
            <a href="/" style="color: #2563eb;">Return to Climb Vision</a>
          </body>
        </html>
      `);
    }

    await storage.verifyUserEmail(user.id);

    res.send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h2>Email Verified Successfully!</h2>
          <p>Your email has been verified. You can now log in to Climb Vision.</p>
          <a href="/" style="color: #2563eb; background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Climb Vision</a>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h2>Verification Failed</h2>
          <p>Something went wrong during email verification.</p>
          <a href="/" style="color: #2563eb;">Return to Climb Vision</a>
        </body>
      </html>
    `);
  }
});

// Password reset request
router.post('/forgot-password', emailLimiter, async (req, res) => {
  try {
    const { email } = resetPasswordSchema.parse(req.body);
    
    const user = await storage.getUserByEmail(email);
    if (!user) {
      // Don't reveal whether email exists
      return res.json({
        message: 'If an account with that email exists, we have sent a password reset link.',
      });
    }

    const resetToken = generateVerificationToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await storage.setPasswordResetToken(user.id, resetToken, resetExpires);

    try {
      await sendPasswordResetEmail(email, resetToken);
    } catch (emailError) {
      console.error('Failed to send reset email:', emailError);
      return res.status(500).json({ 
        error: 'Failed to send reset email. Please try again.' 
      });
    }

    res.json({
      message: 'If an account with that email exists, we have sent a password reset link.',
    });
  } catch (error: any) {
    console.error('Password reset request error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: error.errors[0]?.message || 'Invalid input data' 
      });
    }
    
    res.status(500).json({ 
      error: 'Password reset request failed. Please try again.' 
    });
  }
});

// Password reset confirmation
router.post('/reset-password', authLimiter, async (req, res) => {
  try {
    const { token, password } = confirmResetSchema.parse(req.body);
    
    const user = await storage.getUserByResetToken(token);
    if (!user || !user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ 
        error: 'Invalid or expired reset token.' 
      });
    }

    const hashedPassword = await hashPassword(password);
    await storage.resetUserPassword(user.id, hashedPassword);

    res.json({
      message: 'Password reset successfully. You can now log in with your new password.',
    });
  } catch (error: any) {
    console.error('Password reset error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: error.errors[0]?.message || 'Invalid input data' 
      });
    }
    
    res.status(500).json({ 
      error: 'Password reset failed. Please try again.' 
    });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// Get current user (protected route)
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '') || req.cookies?.token;
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = require('./auth').verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const user = await storage.getUserById(decoded.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profileImageUrl: user.profileImageUrl,
        isGuest: user.isGuest,
        emailVerified: user.emailVerified,
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Failed to get user information' });
  }
});

export { router as authRoutes };