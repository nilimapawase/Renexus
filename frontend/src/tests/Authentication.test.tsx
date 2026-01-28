import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import SignUp from '../components/views/Authentication/SignUp';
import SignIn from '../components/views/Authentication/SignIn';
import Dashboard from '../components/views/Dashboard/Dashboard';
import { vi } from 'vitest';

// Mock the auth context
const mockSignup = vi.fn();
const mockLogin = vi.fn();
const mockAuthContext = {
  signup: mockSignup,
  login: mockLogin,
  user: null,
  loading: false,
  error: null,
};

// Mock the theme context
const mockThemeContext = {
  theme: 'light',
  toggleTheme: vi.fn(),
};

// Wrapper component for testing
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

describe('Authentication Redirection Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Sign-Up Flow', () => {
    test('should redirect to dashboard after successful signup', async () => {
      // Mock successful signup
      mockSignup.mockResolvedValueOnce({
        user: { id: 1, email: 'test@example.com' },
        token: 'fake-token',
      });

      render(
        <TestWrapper>
          <SignUp />
        </TestWrapper>
      );

      // Fill in the signup form
      fireEvent.change(screen.getByLabelText(/full name/i), {
        target: { value: 'John Doe' },
      });
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Password123' },
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'Password123' },
      });
      fireEvent.click(screen.getByLabelText(/accept terms/i));

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));

      // Check for success message
      await waitFor(() => {
        expect(screen.getByText(/account created successfully/i)).toBeInTheDocument();
      });

      // Verify redirection to dashboard
      await waitFor(() => {
        expect(window.location.pathname).toBe('/dashboard');
      });
    });

    test('should show error message and not redirect on failed signup', async () => {
      // Mock failed signup
      mockSignup.mockRejectedValueOnce(new Error('Registration failed'));

      render(
        <TestWrapper>
          <SignUp />
        </TestWrapper>
      );

      // Fill in the signup form
      fireEvent.change(screen.getByLabelText(/full name/i), {
        target: { value: 'John Doe' },
      });
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Password123' },
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'Password123' },
      });
      fireEvent.click(screen.getByLabelText(/accept terms/i));

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));

      // Check for error message
      await waitFor(() => {
        expect(screen.getByText(/registration failed/i)).toBeInTheDocument();
      });

      // Verify no redirection occurred
      expect(window.location.pathname).not.toBe('/dashboard');
    });
  });

  describe('Sign-In Flow', () => {
    test('should redirect to dashboard after successful signin', async () => {
      // Mock successful login
      mockLogin.mockResolvedValueOnce({
        user: { id: 1, email: 'test@example.com' },
        token: 'fake-token',
      });

      render(
        <TestWrapper>
          <SignIn />
        </TestWrapper>
      );

      // Fill in the signin form
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'Password123' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      // Verify redirection to dashboard
      await waitFor(() => {
        expect(window.location.pathname).toBe('/dashboard');
      });
    });

    test('should show error message and not redirect on failed signin', async () => {
      // Mock failed login
      mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));

      render(
        <TestWrapper>
          <SignIn />
        </TestWrapper>
      );

      // Fill in the signin form
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: 'WrongPassword' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      // Check for error message
      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
      });

      // Verify no redirection occurred
      expect(window.location.pathname).not.toBe('/dashboard');
    });
  });

  describe('Navigation Links', () => {
    test('should navigate to signin page from signup page', () => {
      render(
        <TestWrapper>
          <SignUp />
        </TestWrapper>
      );

      // Click the signin link
      fireEvent.click(screen.getByText(/sign in to your account/i));

      // Verify navigation to signin page
      expect(window.location.pathname).toBe('/signin');
    });

    test('should navigate to signup page from signin page', () => {
      render(
        <TestWrapper>
          <SignIn />
        </TestWrapper>
      );

      // Click the signup link
      fireEvent.click(screen.getByText(/create a new account/i));

      // Verify navigation to signup page
      expect(window.location.pathname).toBe('/signup');
    });
  });
}); 