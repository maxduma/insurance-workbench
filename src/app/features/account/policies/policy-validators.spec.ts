import { FormControl, FormGroup } from '@angular/forms';
import { of } from 'rxjs';
import { policyDatesValidator, uniquePolicyNoValidator } from './policy-validators';

describe('uniquePolicyNoValidator', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('debounces input and only checks the latest value', () => {
    const check = vi.fn((policyNo: string) =>
      of({ policyNo, unique: policyNo !== 'MC-2026-0001' }),
    );
    const control = new FormControl('', {
      nonNullable: true,
      asyncValidators: [uniquePolicyNoValidator(check, () => null, 400)],
    });

    control.setValue('MC-2026');
    vi.advanceTimersByTime(200);
    control.setValue('mc-2026-0001');
    expect(control.pending).toBe(true);
    vi.advanceTimersByTime(400);

    expect(check).toHaveBeenCalledTimes(1);
    expect(check).toHaveBeenCalledWith('MC-2026-0001', null);
    expect(control.errors).toEqual({ policyNoTaken: true });
  });

  it('passes the edited policy id so it does not conflict with itself', () => {
    const check = vi.fn(() => of({ policyNo: 'GL-2026-0002', unique: true }));
    const control = new FormControl('GL-2026-0002', {
      nonNullable: true,
      asyncValidators: [uniquePolicyNoValidator(check, () => 5002, 0)],
    });
    vi.advanceTimersByTime(0);
    expect(check).toHaveBeenCalledWith('GL-2026-0002', 5002);
    expect(control.valid).toBe(true);
  });
});

describe('policyDatesValidator', () => {
  const group = (status: string, effective: string, expiration: string) =>
    new FormGroup(
      {
        status: new FormControl(status),
        effective: new FormControl(effective),
        expiration: new FormControl(expiration),
      },
      { validators: policyDatesValidator },
    );

  it('requires dates for bound policies but not for pending ones', () => {
    expect(group('Active', '', '').errors).toEqual({ datesRequired: true });
    expect(group('Pending', '', '').errors).toBeNull();
  });

  it('requires expiration after the effective date', () => {
    expect(group('Active', '2026-07-01', '2026-06-30').errors).toEqual({ dateOrder: true });
    expect(group('Active', '2026-07-01', '2027-06-30').errors).toBeNull();
  });
});
