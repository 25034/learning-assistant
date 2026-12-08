import { type NextFunction, type Request, type Response } from "express";

export type Role = "user" | "admin"

export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Unauthorised" })
    }
    if (req.session.role !== role)
      return res.status(403).json({ error: "Forbidden" })
    next();
  };
}
