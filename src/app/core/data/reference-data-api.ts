import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url';
import { CurrentUser, NewsItem, PortfolioGoal } from '../models/dashboard';

/**
 * Rarely-changing data shared by several widgets. Each stream is requested once
 * and replayed to every subscriber (`shareReplay`), so mounting the dashboard
 * twice or rendering the greeting in the header never triggers duplicate calls.
 */
@Injectable({ providedIn: 'root' })
export class ReferenceDataApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  readonly currentUser$: Observable<CurrentUser> = this.http
    .get<CurrentUser>(`${this.baseUrl}/me`)
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  readonly news$: Observable<NewsItem[]> = this.http
    .get<NewsItem[]>(`${this.baseUrl}/news`, {
      params: { _sort: 'publishedAt', _order: 'desc', _limit: 4 },
    })
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  readonly goals$: Observable<PortfolioGoal[]> = this.http
    .get<PortfolioGoal[]>(`${this.baseUrl}/goals`)
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));
}
