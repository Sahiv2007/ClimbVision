import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState, useEffect } from "react";

interface User {
  id: number;
  email: string;
  name: string;
  profileImageUrl?: string;
  isGuest: boolean;
  emailVerified: boolean;
}

export function useAuth() {
  const [isGuest, setIsGuest] = useState(false);

  // Check if user is a guest on mount
  useEffect(() => {
    const guestStatus = localStorage.getItem("isGuest");
    setIsGuest(guestStatus === "true");
  }, []);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      const token = localStorage.getItem("authToken");
      if (!token && !isGuest) {
        return null;
      }
      
      if (isGuest) {
        return {
          id: 0,
          email: "guest@climbvision.com",
          name: "Guest User",
          isGuest: true,
          emailVerified: true,
        };
      }

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem("authToken");
            return null;
          }
          throw new Error(`${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data.user;
      } catch (err: any) {
        localStorage.removeItem("authToken");
        return null;
      }
    },
    retry: false,
    enabled: true,
  });

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("isGuest");
    setIsGuest(false);
    window.location.href = "/";
  };

  const isAuthenticated = !!user && !isLoading;

  return {
    user: user as User | null,
    isLoading,
    isAuthenticated,
    isGuest,
    logout,
    error,
  };
}