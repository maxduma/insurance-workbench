import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url';
import { Account, Page } from '../models/account';

@Injectable({ providedIn: 'root' })
export class AccountsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  /** De-duplicates concurrent lookups and caches accounts for the session. */
  private readonly byId = new Map<number, Observable<Account>>();

  /** Server-side filtered/sorted/paginated list (json-server `X-Total-Count`). */
  list(params: HttpParams): Observable<Page<Account>> {
    return this.http
      .get<Account[]>(`${this.baseUrl}/accounts`, { params, observe: 'response' })
      .pipe(
        map((response) => {
          const items = response.body ?? [];
          const total = Number(response.headers.get('X-Total-Count') ?? items.length);
          return { items, total };
        }),
      );
  }

  getById(id: number): Observable<Account> {
    let request = this.byId.get(id);
    if (!request) {
      request = this.http.get<Account>(`${this.baseUrl}/accounts/${id}`).pipe(
        catchError((error: unknown) => {
          this.byId.delete(id);
          return throwError(() => error);
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.byId.set(id, request);
    }
    return request;
  }

  invalidate(id: number): void {
    this.byId.delete(id);
  }
}
