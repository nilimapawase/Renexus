// Global type declarations
import React from 'react';

// Augment JSX namespace
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
  
  // Define form event types
  interface FormEvent<T = Element> extends React.SyntheticEvent<T> {
    target: EventTarget & T;
  }
  
  interface ChangeEvent<T = Element> extends React.SyntheticEvent<T> {
    target: EventTarget & T;
  }
  
  // Define input element with value
  interface InputElement extends HTMLInputElement {
    value: string;
  }
}

// Make TypeScript recognize process.env in Next.js
declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_API_URL?: string;
    NODE_ENV: 'development' | 'production' | 'test';
    // Add other environment variables as needed
  }
}

// Declare module for React
declare module 'react' {
  interface HTMLAttributes<T> extends React.AriaAttributes, React.DOMAttributes<T> {
    // Extend with custom attributes if needed
  }
}

// Re-export React to make it available
export = React;
export as namespace React; 