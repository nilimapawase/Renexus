import React from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [isMounted, setIsMounted] = React.useState(false);
  
  React.useEffect(() => {
    setIsMounted(true);
    // Wait until the authentication state is loaded
    if (!loading && !isAuthenticated) {
      // Store the current URL to redirect back after login
      const currentPath = router.asPath;
      
      if (currentPath !== '/auth/login' && currentPath !== '/auth/register' && currentPath !== '/auth/register-tenant') {
        // Only redirect if not already on an auth page
        router.push(`/auth/login?redirect=${encodeURIComponent(currentPath)}`);
      }
    }
  }, [isAuthenticated, loading, router]);
  
  // Don't render anything until client-side hydration is complete
  if (!isMounted) {
    return null;
  }
  
  // Show loading indicator while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-t-4 border-b-4 border-indigo-500 rounded-full animate-spin"></div>
      </div>
    );
  }
  
  // If authenticated, render children
  return isAuthenticated ? <>{children}</> : null;
}; 