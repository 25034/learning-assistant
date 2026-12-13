import { type NextFunction, type Request, type Response } from "express";
import { HttpError } from "../utils/HttpError.ts";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return next(new HttpError(401, 'Unauthorised'));
  }
  next();
}
