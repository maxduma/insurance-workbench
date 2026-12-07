import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL } from '../api/api-base-url';
import { Session } from '../auth/session';

/** Adds the mock bearer token (and the failure-simulation header) to API calls. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(inject(API_BASE_URL))) return next(req);

  const session = inject(Session);
  let headers = req.headers.set('Authorization', `Bearer ${session.token()}`);
  if (session.simulateFailures() && req.method !== 'GET') {
    headers = headers.set('X-Mock-Fail', '1');
  }
  return next(req.clone({ headers }));
};
