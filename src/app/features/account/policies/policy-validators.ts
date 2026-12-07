import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { Observable, catchError, map, of, switchMap, take, timer } from 'rxjs';
import { PolicyNoCheck } from '../../../core/data/policies-api';

export const POLICY_NO_DEBOUNCE_MS = 400;

/**
 * Async uniqueness check for the policy number.
 * Angular unsubscribes the previous validation run on every value change, so the
 * `timer` acts as a debounce and only the last value reaches the API.
 * A failed check doesn't block the form; the server still rejects duplicates (409).
 */
export function uniquePolicyNoValidator(
  check: (policyNo: string, excludeId: number | null) => Observable<PolicyNoCheck>,
  excludeId: () => number | null,
  debounceMs = POLICY_NO_DEBOUNCE_MS,
): AsyncValidatorFn {
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> => {
    const value = (control.value ?? '').trim().toUpperCase();
    if (!value) return of(null);
    return timer(debounceMs).pipe(
      switchMap(() => check(value, excludeId())),
      map((result) => (result.unique ? null : { policyNoTaken: true })),
      catchError(() => of(null)),
      take(1),
    );
  };
}

/**
 * Cross-field rules: bound policies need both dates, and expiration must follow
 * the effective date. Pending policies may not have dates yet.
 */
export const policyDatesValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const status = group.get('status')?.value as string | undefined;
  const effective = group.get('effective')?.value as string | undefined;
  const expiration = group.get('expiration')?.value as string | undefined;
  if (status !== 'Pending' && (!effective || !expiration)) return { datesRequired: true };
  if (effective && expiration && expiration <= effective) return { dateOrder: true };
  return null;
};
