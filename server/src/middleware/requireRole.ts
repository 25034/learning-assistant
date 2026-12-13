import { type NextFunction, type Request, type Response } from "express";
import { HttpError } from "../utils/HttpError.ts";

export type Role = "user" | "admin"

export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return next(new HttpError(401, 'Unauthorised'));
    }
    if (req.session.role !== role)
      return next(new HttpError(403, 'Forbidden'));
    next();
  };
}
