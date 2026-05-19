import { ResponseHeaders } from '@helpers/endpoint'
// import {ApiError as AMP_APIError } from '@amp/index';
// import { logger } from './logger';

const extractIdFromHttpLocationHeaders = (url: string): number | null => {
  // E.g. Location: https://localhost:8000/pet/1
  const idx = url.lastIndexOf('/');
  const id = idx < 0 ? null : Number(url.slice(idx + 1));
  return id;
};

/**
 * Replaces URL placeholders like {id} or {anotherid} with values from request.params
 * @param url - The endpoint with placeholders
 * @param pathParams - The object containing values for those placeholders
 * @returns Fully resolved URL
 */
const resolvePathParams = (
  url: string,
  pathParams: Record<string, any>
): string => {
  return url.replace(/{(.+?)}/g, (_, key) => {
    const value = pathParams[key];
    if (value === undefined) {
      throw new Error(`Missing path param: '${key}' in pathParams`);
    }
    return encodeURIComponent(value);
  });
};

const buildQueryString = (
  queryParams: Record<string, any>
): string => {
  const query = Object.entries(queryParams)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return `${key}=${value.map(encodeURIComponent).join(',')}`;
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join('&');

  return query ? `?${query}` : '';
};

// validate response headers
const validateResponseHeaders = (
  expectedHeaders: ResponseHeaders,
  headers: Record<string,any>
): boolean => {

   // validate location header
  if (expectedHeaders.location) {
    const regex = new RegExp(expectedHeaders.location);
    if(!regex.test(headers.location)) return false
  }

  // validate Content-Range header
  if (expectedHeaders['content-range']) {
    if(!(headers['content-range'] === expectedHeaders['content-range'])) return false
  }

  return true;
};

const catchApiError = (error:any): void => {
  // if (error instanceof AMP_APIError) {
  //   logger.error(
  //     `[API Error] {${error.status}} - ${error.message}\n * Request:`,
  //     error.request,
  //     `\n * Response Body:`,
  //     error.body
  //   );
  // }
};

export const HTTPUtils = {
  buildQueryString : buildQueryString,
  resolvePathParams : resolvePathParams,
  extractIdFromHttpLocationHeaders: extractIdFromHttpLocationHeaders,
  validateResponseHeaders: validateResponseHeaders,
  catchApiError: catchApiError
}
