import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url';
import { SKIP_ERROR_TOAST } from '../http/error-interceptor';
import { Policy, PolicyDraft } from '../models/policy';

export interface PolicyNoCheck {
  policyNo: string;
  unique: boolean;
}

@Injectable({ providedIn: 'root' })
export class PoliciesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  listByAccount(accountId: number): Observable<Policy[]> {
    return this.http.get<Policy[]>(`${this.baseUrl}/policies`, {
      params: { accountId, _sort: 'id', _order: 'asc' },
    });
  }

  create(accountId: number, draft: PolicyDraft): Observable<Policy> {
    return this.http.post<Policy>(`${this.baseUrl}/policies`, { ...draft, accountId });
  }

  update(id: number, draft: PolicyDraft): Observable<Policy> {
    return this.http.patch<Policy>(`${this.baseUrl}/policies/${id}`, draft);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/policies/${id}`);
  }

  /** Backs the async validator; failures are handled inline, so no toast. */
  checkUnique(policyNo: string, excludeId: number | null): Observable<PolicyNoCheck> {
    const params: Record<string, string | number> = { policyNo };
    if (excludeId !== null) params['excludeId'] = excludeId;
    return this.http.get<PolicyNoCheck>(`${this.baseUrl}/policies/check-unique`, {
      params,
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    });
  }
}
