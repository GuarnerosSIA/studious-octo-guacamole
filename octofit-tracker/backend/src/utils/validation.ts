import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requiredString(input: Record<string, unknown>, field: string): string {
  const value = input[field];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(`${field} is required`, 400);
  }
  return value.trim();
}

export function requiredObjectId(input: Record<string, unknown>, field: string): mongoose.Types.ObjectId {
  const value = input[field];
  if (typeof value !== 'string' || !mongoose.Types.ObjectId.isValid(value) || !/^[0-9a-fA-F]{24}$/.test(value)) {
    throw new HttpError(`${field} must be a well-formed ObjectId`, 400);
  }
  return new mongoose.Types.ObjectId(value);
}

export function requireObjectIdArray(input: Record<string, unknown>, field: string): mongoose.Types.ObjectId[] {
  const value = input[field];
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new HttpError(`${field} must be an array`, 400);

  return value.map((item, index) => {
    if (typeof item !== 'string' || !mongoose.Types.ObjectId.isValid(item) || !/^[0-9a-fA-F]{24}$/.test(item)) {
      throw new HttpError(`${field}[${index}] must be a well-formed ObjectId`, 400);
    }
    return new mongoose.Types.ObjectId(item);
  });
}

