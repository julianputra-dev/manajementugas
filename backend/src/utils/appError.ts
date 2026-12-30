export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Record<string, string>;
  public readonly isOperational = true;

  constructor(statusCode: number, message: string, errors?: Record<string, string>) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
