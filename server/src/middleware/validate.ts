import { z, type ZodType } from "zod";
import type { NextFunction, Request, Response } from "express";

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: z.flattenError(result.error).fieldErrors,
      });
    }

    req.body = result.data;
    next();
  };
}
