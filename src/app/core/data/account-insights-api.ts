import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url';
import {
  AccountAlert,
  AccountMetrics,
  Message,
  Recommendation,
  Winnability,
} from '../models/account-insights';

/** Account-scoped read models + the small mutations the Account screen needs. */
@Injectable({ providedIn: 'root' })
export class AccountInsightsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  alerts(accountId: number): Observable<AccountAlert[]> {
    return this.http.get<AccountAlert[]>(`${this.baseUrl}/alerts`, { params: { accountId } });
  }

  metrics(accountId: number): Observable<AccountMetrics | null> {
    return this.http
      .get<AccountMetrics[]>(`${this.baseUrl}/metrics`, { params: { accountId } })
      .pipe(map((rows) => rows[0] ?? null));
  }

  winnability(accountId: number): Observable<Winnability | null> {
    return this.http
      .get<Winnability[]>(`${this.baseUrl}/winnability`, { params: { accountId } })
      .pipe(map((rows) => rows[0] ?? null));
  }

  recommendations(accountId: number): Observable<Recommendation[]> {
    return this.http.get<Recommendation[]>(`${this.baseUrl}/recommendations`, {
      params: { accountId },
    });
  }

  setRecommendationApplied(id: number, applied: boolean): Observable<Recommendation> {
    return this.http.patch<Recommendation>(`${this.baseUrl}/recommendations/${id}`, { applied });
  }

  messages(accountId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/messages`, {
      params: { accountId, _sort: 'sentAt', _order: 'desc' },
    });
  }

  /** Stores the reply, then marks the thread as responded. */
  reply(messageId: number, body: string): Observable<Message> {
    return this.http
      .post(`${this.baseUrl}/replies`, { messageId, body, sentAt: new Date().toISOString() })
      .pipe(
        switchMap(() =>
          this.http.patch<Message>(`${this.baseUrl}/messages/${messageId}`, {
            status: 'responded',
          }),
        ),
      );
  }
}
