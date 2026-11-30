import { type NextFunction, type Request, type Response } from "express";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorised" })
  }
  next();
}
