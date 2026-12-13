export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// for zod errors
export class ValidationError extends HttpError {
  details: Record<string, string[] | undefined>;

  constructor(details: Record<string, string[] | undefined>) {
    super(400, "Validation failed");
    this.details = details;
  }
}
