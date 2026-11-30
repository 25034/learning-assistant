import { PgStore, pool } from "./db.ts"
import session from "express-session"

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET not set");
}

export const sessionMiddleware = session({
  store: new PgStore({
    pool: pool,
    tableName: 'user_sessions',
    pruneSessionInterval: 60 * 15,
  }),
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  },
});
