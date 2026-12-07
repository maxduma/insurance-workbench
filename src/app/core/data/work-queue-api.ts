import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url';
import { WorkItem, WorkItemStatus } from '../models/work-item';

@Injectable({ providedIn: 'root' })
export class WorkQueueApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  list(): Observable<WorkItem[]> {
    return this.http.get<WorkItem[]>(`${this.baseUrl}/workQueue`, {
      params: { _sort: 'created', _order: 'desc' },
    });
  }

  updateStatus(id: number, status: WorkItemStatus): Observable<WorkItem> {
    return this.http.patch<WorkItem>(`${this.baseUrl}/workQueue/${id}`, { status });
  }
}
