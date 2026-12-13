import type { NextFunction, Request, Response } from "express";
import { HttpError, ValidationError } from "../utils/HttpError.ts";

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ValidationError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  // express.json error on malformed body
  if (typeof err === "object" && err !== null && (err as { type?: string }).type === "entity.parse.failed") {
    return res.status(400).json({ error: 'malformed JSON' });
  }

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
}
