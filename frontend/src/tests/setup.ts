import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock window.location
const mockLocation = {
  pathname: '/',
  assign: vi.fn(),
  replace: vi.fn(),
};

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
  window.location.pathname = '/';
}); 