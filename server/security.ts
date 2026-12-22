import type { Express, Request } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { AuthenticatedRequest } from "./auth";

/** Global hardening: trust-proxy (for correct client IPs), security headers. */
export function applySecurity(app: Express) {
  // One reverse proxy hop (Replit, Render, etc.). Without this every client shares the proxy's IP
  // and rate limits become global.
  app.set("trust proxy", 1);

  app.use(
    helmet({
      // The Vite dev server and Leaflet tiles/Firebase popups need a looser CSP than helmet's default.
      // Tighten once the production origin list is known.
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }, // Firebase Google popup
    }),
  );
}

const keyFor = (req: Request) => {
  const userId = (req as AuthenticatedRequest).userId;
  return userId ? `u:${userId}` : `ip:${req.ip}`;
};

const limitJson = (message: string) => ({ error: message });

/** Brute-force protection for login/register/reset. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: limitJson("Too many attempts. Please try again later."),
});

/** Costs real money per call, so limits are tight. Signed-in users get more headroom than anonymous callers. */
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: (req) => ((req as AuthenticatedRequest).userId ? 30 : 5),
  keyGenerator: keyFor,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: limitJson("AI request limit reached. Please try again later."),
});

/** Hard ceiling across all callers so a distributed abuser can't run up the bill. Resets on restart. */
const DAILY_AI_CAP = Number(process.env.AI_DAILY_LIMIT ?? 500);
let dayStart = Date.now();
let dayCount = 0;
export const aiDailyCap = (_req: Request, res: any, next: any) => {
  if (Date.now() - dayStart > 24 * 60 * 60 * 1000) {
    dayStart = Date.now();
    dayCount = 0;
  }
  if (++dayCount > DAILY_AI_CAP) {
    return res.status(503).json(limitJson("AI features are temporarily unavailable. Please try again tomorrow."));
  }
  next();
};

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

/**
 * Verifies a Firebase ID token (signature, issuer, audience, expiry) and returns the trusted claims.
 * Throws if invalid or if FIREBASE project id isn't configured.
 */
export async function verifyFirebaseIdToken(idToken: string) {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("FIREBASE_PROJECT_ID is not configured");

  const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    algorithms: ["RS256"],
  });
  if (!payload.sub) throw new Error("Firebase token has no subject");
  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    emailVerified: payload.email_verified === true,
    name: typeof payload.name === "string" ? payload.name : undefined,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}
