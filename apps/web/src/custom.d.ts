// This file contains custom type declarations for the project

// Add React type declarations
declare module 'react' {
  import * as React from 'react';
  export = React;
  export as namespace React;
}

// Add Next.js type declarations
declare module 'next/link' {
  import * as React from 'react';
  const Link: React.FC<{
    href: string;
    as?: string;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    prefetch?: boolean;
    locale?: string | false;
    className?: string;
    children: React.ReactNode;
  }>;
  export default Link;
}

declare module 'next/router' {
  export interface NextRouter {
    route: string;
    pathname: string;
    query: Record<string, string | string[]>;
    asPath: string;
    push(url: string, as?: string, options?: any): Promise<boolean>;
    replace(url: string, as?: string, options?: any): Promise<boolean>;
    reload(): void;
    back(): void;
    prefetch(url: string): Promise<void>;
    beforePopState(cb: (state: any) => boolean): void;
    events: {
      on(type: string, handler: (...args: any[]) => void): void;
      off(type: string, handler: (...args: any[]) => void): void;
      emit(type: string, ...args: any[]): void;
    };
    isFallback: boolean;
    isReady: boolean;
    isPreview: boolean;
  }

  export function useRouter(): NextRouter;
}

// Add Next.js App types
declare module 'next/app' {
  import * as React from 'react';
  
  export interface AppProps {
    Component: React.ComponentType<any>;
    pageProps: any;
  }
}

// Add Next.js Head types
declare module 'next/head' {
  import * as React from 'react';
  
  export default function Head(props: { children?: React.ReactNode }): JSX.Element;
}

// Add generic Next.js module
declare module 'next' {
  export * from 'next/app';
  
  export interface NextPage<P = {}, IP = P> {
    (props: P): JSX.Element | null;
    getInitialProps?(context: any): Promise<IP>;
  }
}

// Add Node.js process environment
declare namespace NodeJS {
  interface Process {
    env: ProcessEnv;
  }
  
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    NEXT_PUBLIC_API_URL?: string;
    [key: string]: string | undefined;
  }
}

// Add global process for browser environment
declare const process: NodeJS.Process; 