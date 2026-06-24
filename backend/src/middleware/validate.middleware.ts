import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../shared/errors/index.js';

type RequestPart = 'body' | 'params' | 'query';

export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const message = result.error.errors.map((e) => e.message).join(', ');
      return next(new ValidationError(message));
    }
    req[part] = result.data;
    next();
  };
}
