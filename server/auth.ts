import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { Request, Response, NextFunction } from 'express';

// Never fall back to a known string: a guessable secret lets anyone forge tokens.
// In production a missing secret is fatal; in dev we use a random per-process one
// (tokens simply stop working across restarts).
const JWT_SECRET: string = (() => {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
  }
  console.warn('[auth] JWT_SECRET missing or shorter than 32 chars; using a random ephemeral secret for this process.');
  return crypto.randomBytes(48).toString('hex');
})();
const JWT_EXPIRES_IN = '7d';

// Email configuration
const emailTransporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// JWT token utilities
export const generateToken = (userId: number) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN, algorithm: 'HS256' });
};

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as { userId: number };
  } catch (error) {
    return null;
  }
};

// Password utilities
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

// Token generation for email verification and password reset
export const generateVerificationToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// Email sending utilities
export const sendVerificationEmail = async (email: string, token: string, name: string) => {
  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5000'}/verify-email?token=${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Verify Your Climbing App Account',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <h2 style="color: #2563eb;">Welcome to Climbing App, ${name}!</h2>
        <p>Thank you for signing up. Please verify your email address to complete your registration.</p>
        <div style="margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #6b7280;">${verificationUrl}</p>
        <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
          If you didn't create this account, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await emailTransporter.sendMail(mailOptions);
    console.log('Verification email sent to:', email);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5000'}/reset-password?token=${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Reset Your Climbing App Password',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <h2 style="color: #2563eb;">Password Reset Request</h2>
        <p>You requested a password reset for your Climbing App account.</p>
        <div style="margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>This link will expire in 1 hour for security reasons.</p>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #6b7280;">${resetUrl}</p>
        <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
          If you didn't request this password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await emailTransporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Auth middleware
export interface AuthenticatedRequest extends Request {
  userId?: number;
}

const readBearer = (req: Request): string | undefined => {
  const header = req.header('Authorization');
  return header?.startsWith('Bearer ') ? header.slice(7) : undefined;
};

/** Requires a valid token for a real (non-guest) account; sets req.userId. */
export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const token = readBearer(req);
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const decoded = verifyToken(token);
  // userId 0 is the guest sentinel and must never reach per-user data.
  if (!decoded || !Number.isInteger(decoded.userId) || decoded.userId <= 0) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  req.userId = decoded.userId;
  next();
};

/** Sets req.userId when a valid real-user token is present; never rejects. */
export const optionalAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const token = readBearer(req);
  const decoded = token ? verifyToken(token) : null;
  if (decoded && Number.isInteger(decoded.userId) && decoded.userId > 0) {
    req.userId = decoded.userId;
  }
  next();
};
