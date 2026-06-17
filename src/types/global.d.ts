declare module 'lucide-react';

declare namespace NodeJS {
  interface Process {
    env: ProcessEnv;
  }
  interface ProcessEnv {
    SESSION_SECRET?: string;
    DATABASE_URL?: string;
    NODE_ENV?: string;
    [key: string]: string | undefined;
  }
}

declare var process: NodeJS.Process;
