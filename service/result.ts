import type { ServiceError } from "./errors";

export type Result<T> =
  | { success: true; data: T }
  | { success: false; error: ServiceError };

export function ok<T>(data: T): Result<T> {
  return { success: true, data };
}

export function err(error: ServiceError): Result<never> {
  return { success: false, error };
}
