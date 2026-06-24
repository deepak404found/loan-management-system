import { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export function sendSuccess<T>(res: Response, message: string, data: T, statusCode = 200): void {
  res.status(statusCode).json({ success: true, message, data });
}

export function sendError(res: Response, message: string, statusCode = 500): void {
  res.status(statusCode).json({ success: false, message });
}
