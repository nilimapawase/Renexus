declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    PORT?: string;
    JWT_SECRET?: string;
    JWT_EXPIRES_IN?: string;
    DATABASE_URL?: string;
    FRONTEND_URL?: string;
  }
  
  interface Process {
    env: ProcessEnv;
    exit(code?: number): never;
    on(event: string, listener: Function): this;
  }
}

declare const process: NodeJS.Process; 