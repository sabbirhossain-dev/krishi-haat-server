export function createHttpError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function assertPositiveNumber(value, fieldName) {
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) {
    throw createHttpError(`${fieldName} must be a positive number`, 400);
  }
  return num;
}

export function assertNonNegativeNumber(value, fieldName) {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    throw createHttpError(`${fieldName} cannot be negative`, 400);
  }
  return num;
}

export function assertFutureDate(value, fieldName = 'Date') {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime()) || parsed <= new Date()) {
    throw createHttpError(`${fieldName} must be a valid future date`, 400);
  }
  return parsed;
}
