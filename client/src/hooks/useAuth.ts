import { useState, useEffect } from "react";
import { onAuthStateChange, logoutUser, type User as FirebaseUser } from "@/lib/firebase";

interface User {
  id: string;
  email: string;
  name: string;
  profileImageUrl?: string;
  isGuest: boolean;
  emailVerified: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("isGuest") === "true";
    }
    return false;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChange((firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in with Firebase
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email || "",
          name: firebaseUser.displayName || "User",
          profileImageUrl: firebaseUser.photoURL || undefined,
          isGuest: false,
          emailVerified: firebaseUser.emailVerified,
        });
        setIsGuest(false);
        localStorage.removeItem("isGuest");
      } else if (isGuest) {
        // User is in guest mode
        setUser({
          id: "guest",
          email: "guest@climbvision.com",
          name: "Guest User",
          isGuest: true,
          emailVerified: true,
        });
      } else {
        // No user signed in
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [isGuest]);

  const logout = async () => {
    try {
      await logoutUser();
      setIsGuest(false);
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const setGuestMode = () => {
    setIsGuest(true);
    localStorage.setItem("isGuest", "true");
  };

  const isAuthenticated = !!user && !isLoading;

  return {
    user,
    isLoading,
    isAuthenticated,
    isGuest,
    logout,
    setGuestMode,
    error: null,
  };
}