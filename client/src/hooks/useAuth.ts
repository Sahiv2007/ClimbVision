import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: number;
  email: string;
  name: string;
  username?: string;
  emailVerified: boolean;
  isGuest: boolean;
  profileImageUrl?: string;
  location?: string;
  city?: string;
}

interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get current user query
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return null;

      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem("authToken");
            localStorage.removeItem("user");
            return null;
          }
          throw new Error("Failed to fetch user");
        }

        const data = await response.json();
        return data.user;
      } catch (error) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          await fetch("/api/auth/logout", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (error) {
          console.error("Logout request failed:", error);
        }
      }
    },
    onSettled: () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      queryClient.clear();
      window.location.href = "/";
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }): Promise<AuthResponse> => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response as unknown as AuthResponse;
    },
    onSuccess: (data: AuthResponse) => {
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: async (userData: { email: string; password: string; name: string }): Promise<AuthResponse> => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response as unknown as AuthResponse;
    },
    onSuccess: (data: AuthResponse) => {
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Welcome to Climbing App!",
        description: data.message,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Guest login mutation
  const guestLoginMutation = useMutation({
    mutationFn: async (): Promise<AuthResponse> => {
      const response = await apiRequest("POST", "/api/auth/guest", {});
      return response as unknown as AuthResponse;
    },
    onSuccess: (data: AuthResponse) => {
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Welcome, Guest!",
        description: "You can explore the app. Sign up anytime to save your progress.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to create guest session",
        variant: "destructive",
      });
    },
  });

  // Email verification mutation
  const verifyEmailMutation = useMutation({
    mutationFn: async (token: string) => {
      return await apiRequest("POST", "/api/auth/verify-email", { token });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Email Verified!",
        description: "Your email has been successfully verified.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid or expired verification link.",
        variant: "destructive",
      });
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    isGuest: user?.isGuest || false,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    guestLogin: guestLoginMutation.mutate,
    logout: logoutMutation.mutate,
    verifyEmail: verifyEmailMutation.mutate,
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
    isGuestLoginPending: guestLoginMutation.isPending,
    isLogoutPending: logoutMutation.isPending,
    isVerifyEmailPending: verifyEmailMutation.isPending,
  };
}