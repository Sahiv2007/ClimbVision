import { useState, useEffect } from 'react';

interface User {
  id: number;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  nickname?: string;
  isGuest?: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('authToken');
      const isGuest = localStorage.getItem('isGuest') === 'true';
      
      if (isGuest) {
        setUser({ id: 0, email: '', name: 'Guest User', isGuest: true });
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      if (!token) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('authToken');
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('authToken');
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('authToken', token);
    localStorage.removeItem('isGuest');
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('isGuest');
    sessionStorage.removeItem('profilePromptDismissed');
    setUser(null);
    setIsAuthenticated(false);
    // Force redirect to login screen
    window.location.href = '/';
  };

  const setGuestMode = () => {
    localStorage.removeItem('authToken');
    localStorage.setItem('isGuest', 'true');
    setUser({ id: 0, email: '', name: 'Guest User', isGuest: true });
    setIsAuthenticated(false);
    setIsLoading(false);
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    isGuest: user?.isGuest || localStorage.getItem('isGuest') === 'true',
    login,
    logout,
    setGuestMode,
  };
}