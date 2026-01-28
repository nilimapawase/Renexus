import React from 'react';
import { useRouter } from 'next/router';

// Types
interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  tenantId: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

// Create context
const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

// Provider component
interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = React.useState<User | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isClient, setIsClient] = React.useState(false);
  
  const router = useRouter();

  // First useEffect to safely determine if we're on client side
  React.useEffect(() => {
    setIsClient(true);
  }, []);

  // Load user from localStorage on initial load (client-side only)
  React.useEffect(() => {
    // Skip if not client-side yet
    if (!isClient) return;
    
    const loadUser = () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Failed to load user from localStorage', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadUser();
  }, [isClient]);

  // Login function
  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    
    // Store in localStorage (client-side only)
    if (isClient) {
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
    }
  };

  // Logout function
  const logout = () => {
    setToken(null);
    setUser(null);
    
    // Remove from localStorage (client-side only)
    if (isClient) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    
    // Redirect to login page
    router.push('/auth/login');
  };

  // Check if user is authenticated
  const isAuthenticated = !!token && !!user;

  // Context value
  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = React.useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}; 