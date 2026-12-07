import { InjectionToken } from '@angular/core';

/**
 * Base URL of the mock REST API. The dev server proxies `/api` to json-server
 * (see proxy.conf.json) and Vercel routes it to a serverless function, so the
 * same relative URL works in every environment.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
