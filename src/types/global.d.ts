import type { Mongoose } from "mongoose";

declare global {
  var mongooseCache:
    | {
        conn: Mongoose | null;
        promise: Promise<Mongoose> | null;
      }
    | undefined;

  namespace NodeJS {
    interface ProcessEnv {
      MONGODB_URI?: string;
      JWT_SECRET?: string;
    }
  }
}

export {};
