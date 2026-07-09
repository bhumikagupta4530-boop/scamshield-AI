import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types.ts';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUserInContext: (updatedUser: User) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark'); // Default to modern dark SaaS vibe
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Show premium notifications
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle light/dark
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('scamshield_theme', nextTheme);
  };

  // Read auth token, user and theme on mount
  useEffect(() => {
    const initialize = async () => {
      const storedToken = localStorage.getItem('scamshield_token');
      const storedUser = localStorage.getItem('scamshield_user');
      const storedTheme = localStorage.getItem('scamshield_theme');

      if (storedTheme === 'light' || storedTheme === 'dark') {
        setTheme(storedTheme);
      } else {
        localStorage.setItem('scamshield_theme', 'dark');
      }

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));

        // Optional check validity of token with /api/auth/me
        try {
          const res = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
            },
          });
          if (res.ok) {
            const freshUser = await res.json();
            setUser(freshUser);
            localStorage.setItem('scamshield_user', JSON.stringify(freshUser));
          } else {
            // invalid token, clear
            localStorage.removeItem('scamshield_token');
            localStorage.removeItem('scamshield_user');
            setToken(null);
            setUser(null);
          }
        } catch {
          // Off-line or API unavailable, keep stored credentials for resilience
        }
      }
      setLoading(false);
    };

    initialize();
  }, []);

  // Update root element class for Tailwind-4 dark mode or toggle states
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.backgroundColor = '#0b0f19'; // Rich premium dark background
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#f8fafc'; // Safe slate background
    }
  }, [theme]);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('scamshield_token', newToken);
    localStorage.setItem('scamshield_user', JSON.stringify(newUser));
    showToast(`Welcome back, ${newUser.fullName}!`, 'success');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('scamshield_token');
    localStorage.removeItem('scamshield_user');
    showToast('Logged out successfully', 'info');
  };

  const updateUserInContext = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('scamshield_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUserInContext,
        theme,
        toggleTheme,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
