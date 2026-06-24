import { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/errors/index.js';
import { sendError } from '../shared/utils/response.js';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  console.error(err);
  sendError(res, 'Internal server error', 500);
}
