import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetail } from '../models/manager.models';

export interface ParsedApiError {
  status: number;
  code: string | null;
  detail: string | null;
  errors: readonly string[] | Record<string, string | string[]> | null;
  problem: ProblemDetail | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isProblemErrors(
  value: unknown,
): value is readonly string[] | Record<string, string | string[]> {
  if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
    return true;
  }
  if (isRecord(value)) {
    return Object.values(value).every(
      (entry) =>
        typeof entry === 'string' ||
        (Array.isArray(entry) && entry.every((item) => typeof item === 'string')),
    );
  }
  return false;
}

/**
 * Parse an HttpErrorResponse into a structured RFC 9457 ProblemDetail summary.
 * Safely handles non-JSON bodies, network failures (status 0), and missing fields.
 */
export function parseApiError(error: unknown): ParsedApiError {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (isRecord(body)) {
      const problem: ProblemDetail = {
        type: typeof body['type'] === 'string' ? body['type'] : undefined,
        title: typeof body['title'] === 'string' ? body['title'] : undefined,
        status: typeof body['status'] === 'number' ? body['status'] : error.status,
        detail: typeof body['detail'] === 'string' ? body['detail'] : undefined,
        instance: typeof body['instance'] === 'string' ? body['instance'] : undefined,
        code: typeof body['code'] === 'string' ? body['code'] : undefined,
        errors: isProblemErrors(body['errors']) ? body['errors'] : undefined,
      };
      return {
        status: problem.status ?? error.status,
        code: problem.code ?? null,
        detail: problem.detail ?? null,
        errors: problem.errors ?? null,
        problem,
      };
    }
    return {
      status: error.status,
      code: null,
      detail: null,
      errors: null,
      problem: null,
    };
  }

  return {
    status: 0,
    code: null,
    detail: null,
    errors: null,
    problem: null,
  };
}
