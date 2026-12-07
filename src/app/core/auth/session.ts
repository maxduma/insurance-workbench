import { Injectable, computed, effect, signal } from '@angular/core';

export const ROLES = ['underwriter', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

const ROLE_KEY = 'iw.role';
const FAILURES_KEY = 'iw.simulateFailures';

function readStorage(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the session simply won't persist.
  }
}

/**
 * Mock authentication session. Holds the current role (drives the bearer token,
 * the route guard and edit permissions) plus a developer switch that makes the
 * mock API fail every write, to demonstrate optimistic-update rollbacks.
 */
@Injectable({ providedIn: 'root' })
export class Session {
  readonly role = signal<Role>(readStorage(ROLE_KEY) === 'viewer' ? 'viewer' : 'underwriter');
  readonly simulateFailures = signal(readStorage(FAILURES_KEY) === 'true');

  readonly token = computed(() => `mock-${this.role()}`);
  readonly canEdit = computed(() => this.role() === 'underwriter');

  constructor() {
    effect(() => writeStorage(ROLE_KEY, this.role()));
    effect(() => writeStorage(FAILURES_KEY, String(this.simulateFailures())));
  }

  hasRole(...roles: Role[]): boolean {
    return roles.includes(this.role());
  }
}
