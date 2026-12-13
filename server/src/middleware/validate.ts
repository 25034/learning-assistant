import { z, type ZodType } from "zod";
import type { NextFunction, Request, Response } from "express";
import { ValidationError } from "../utils/HttpError.ts";

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new ValidationError(z.flattenError(result.error).fieldErrors));
    }

    req.body = result.data;
    next();
  };
}
