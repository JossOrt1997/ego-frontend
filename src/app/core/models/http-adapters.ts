import { ApiResponse, PageResponse } from './api.models';

type MaybeApiResponse<T> = ApiResponse<T> | T;

export function unwrapResponse<T>(response: MaybeApiResponse<T>): T {
  if (response && typeof response === 'object' && 'data' in (response as object)) {
    const maybeData = (response as ApiResponse<T>).data;
    if (typeof maybeData !== 'undefined') {
      return maybeData;
    }
  }

  return response as T;
}

export function toPage<T>(value: T[] | PageResponse<T>): PageResponse<T> {
  if (Array.isArray(value)) {
    return {
      content: value,
      number: 0,
      size: value.length,
      totalElements: value.length,
      totalPages: 1,
      last: true
    };
  }

  return value;
}
