import { ApiError } from '../utils/ApiError.js';

export const validateRequest = (schema, property = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[property]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new ApiError(400, 'Request validation failed.', details));
  }
  req[property] = result.data;
  return next();
};
