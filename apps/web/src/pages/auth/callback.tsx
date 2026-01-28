import React from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';

const AuthCallbackPage: NextPage = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isClient, setIsClient] = React.useState(false);
  
  // Set client-side flag
  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  React.useEffect(() => {
    const handleCallback = async () => {
      try {
        // Skip if not client-side yet
        if (!isClient) return;
        
        // Extract token from URL
        const { token } = router.query;
        
        if (!token || typeof token !== 'string') {
          throw new Error('No token found in URL');
        }
        
        // Fetch user data using the token
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${apiUrl}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }
        
        const userData = await response.json();
        
        // Login with the token and user data
        login(token, userData.user);
        
        // Redirect to dashboard
        router.push('/dashboard');
      } catch (error) {
        console.error('Authentication callback error:', error);
        setError(error instanceof Error ? error.message : 'Authentication failed');
        router.push('/auth/login?error=auth_failed');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (router.isReady && router.query.token && isClient) {
      handleCallback();
    } else if (router.isReady && !router.query.token && isClient) {
      setError('No authentication token provided');
      setIsLoading(false);
    }
  }, [router.isReady, router.query, login, router, isClient]);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="p-8 text-center">
        {isLoading ? (
          <>
            <h1 className="text-2xl font-bold">Completing authentication...</h1>
            <p className="mt-4 text-gray-600">Please wait while we log you in.</p>
            <div className="w-16 h-16 mt-8 border-t-4 border-b-4 border-indigo-500 rounded-full animate-spin"></div>
          </>
        ) : error ? (
          <>
            <h1 className="text-2xl font-bold text-red-600">Authentication Error</h1>
            <p className="mt-4 text-gray-600">{error}</p>
            <button 
              className="px-4 py-2 mt-4 text-white bg-indigo-600 rounded hover:bg-indigo-700"
              onClick={() => router.push('/auth/login')}
            >
              Return to Login
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default AuthCallbackPage; 