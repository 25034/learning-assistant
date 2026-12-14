import { z, ZodError, type ZodType } from "zod";
import type { NextFunction, Request, Response } from "express";
import { ValidationError } from "../utils/HttpError.ts";

function toValidationError(error: ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  return new ValidationError(
    formErrors.length > 0 ? { ...fieldErrors, _root: formErrors } : fieldErrors
  );
}

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(toValidationError(result.error));
    }

    req.body = result.data;
    next();
  };
}

export function validateParams<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return next(toValidationError(result.error));
    }

    next();
  };
}
