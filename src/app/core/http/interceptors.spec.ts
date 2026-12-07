import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Session } from '../auth/session';
import { ToastService } from '../notifications/toast-service';
import { ApiError } from './api-error';
import { authInterceptor } from './auth-interceptor';
import { SKIP_ERROR_TOAST, errorInterceptor } from './error-interceptor';

describe('HTTP interceptors', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: Session;
  let toasts: ToastService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    toasts = TestBed.inject(ToastService);
  });

  afterEach(() => backend.verify());

  describe('authInterceptor', () => {
    it('adds the mock bearer token for the current role', () => {
      session.role.set('viewer');
      http.get('/api/accounts').subscribe();
      const req = backend.expectOne('/api/accounts');
      expect(req.request.headers.get('Authorization')).toBe('Bearer mock-viewer');
      req.flush([]);
    });

    it('adds X-Mock-Fail to writes only when failure simulation is on', () => {
      session.simulateFailures.set(true);
      http.get('/api/accounts').subscribe();
      http.patch('/api/policies/1', {}).subscribe();
      const get = backend.expectOne({ method: 'GET', url: '/api/accounts' });
      const patch = backend.expectOne({ method: 'PATCH', url: '/api/policies/1' });
      expect(get.request.headers.has('X-Mock-Fail')).toBe(false);
      expect(patch.request.headers.get('X-Mock-Fail')).toBe('1');
      get.flush([]);
      patch.flush({});
    });

    it('leaves third-party requests untouched', () => {
      http.get('https://example.com/data').subscribe();
      const req = backend.expectOne('https://example.com/data');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });
  });

  describe('errorInterceptor', () => {
    it('maps errors to ApiError and shows a friendly toast', () => {
      let error: unknown;
      http.post('/api/policies', {}).subscribe({ error: (e: unknown) => (error = e) });
      backend
        .expectOne('/api/policies')
        .flush(
          { message: 'Policy number MC-1 already exists.' },
          { status: 409, statusText: 'Conflict' },
        );

      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(409);
      expect(toasts.toasts().map((t) => t.message)).toEqual(['Policy number MC-1 already exists.']);
    });

    it('does not toast when the request opts out', () => {
      http
        .get('/api/policies/check-unique', {
          context: new HttpContext().set(SKIP_ERROR_TOAST, true),
        })
        .subscribe({ error: () => undefined });
      backend
        .expectOne('/api/policies/check-unique')
        .flush(null, { status: 404, statusText: 'Not Found' });
      expect(toasts.toasts()).toEqual([]);
    });

    it('retries a failed GET once on transient errors', () => {
      vi.useFakeTimers();
      let result: unknown;
      http.get('/api/news').subscribe((value) => (result = value));
      backend.expectOne('/api/news').flush(null, { status: 503, statusText: 'Unavailable' });
      vi.advanceTimersByTime(400);
      backend.expectOne('/api/news').flush([{ id: 1 }]);
      expect(result).toEqual([{ id: 1 }]);
      expect(toasts.toasts()).toEqual([]);
      vi.useRealTimers();
    });
  });
});
