import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { PoliciesApi } from '../../../core/data/policies-api';
import { ToastService } from '../../../core/notifications/toast-service';
import {
  POLICY_LINES,
  POLICY_NO_PATTERN,
  POLICY_STATUSES,
  Policy,
  PolicyDraft,
  PolicyLine,
  PolicyStatus,
} from '../../../core/models/policy';
import { Icon } from '../../../shared/ui/icon';
import { errorMessage } from '../../../shared/utils/load-state';
import { AccountDetailStore } from '../data/account-detail-store';
import { policyDatesValidator, uniquePolicyNoValidator } from './policy-validators';

export interface PolicyFormData {
  policy?: Policy;
}

const MONEY_FIELDS = [
  'expiringTech',
  'expiringPremium',
  'renewalToTech',
  'renewalTech',
  'premium',
] as const;

@Component({
  selector: 'app-policy-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './policy-form-dialog.html',
  styleUrl: './policy-form-dialog.scss',
})
export class PolicyFormDialog {
  private readonly data = inject<PolicyFormData>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<Policy>>(DialogRef);
  private readonly store = inject(AccountDetailStore);
  private readonly toasts = inject(ToastService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly policiesApi = inject(PoliciesApi);

  protected readonly editing = this.data.policy ?? null;
  protected readonly lines = POLICY_LINES;
  protected readonly statuses = POLICY_STATUSES;
  protected readonly moneyFields = [
    { key: 'expiringTech', label: 'Expiring tech' },
    { key: 'expiringPremium', label: 'Expiring premium' },
    { key: 'renewalToTech', label: 'Renewal to tech' },
    { key: 'renewalTech', label: 'Renewal tech' },
    { key: 'premium', label: 'Renewal premium' },
  ] as const;

  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      policyNo: [
        this.editing?.policyNo ?? '',
        {
          validators: [Validators.required, Validators.pattern(POLICY_NO_PATTERN)],
          asyncValidators: [
            uniquePolicyNoValidator(
              (policyNo, excludeId) => this.policiesApi.checkUnique(policyNo, excludeId),
              () => this.editing?.id ?? null,
            ),
          ],
        },
      ],
      lob: [(this.editing?.lob ?? '') as PolicyLine | '', Validators.required],
      status: [(this.editing?.status ?? 'Active') as PolicyStatus, Validators.required],
      effective: [this.editing?.effective ?? ''],
      expiration: [this.editing?.expiration ?? ''],
      expiringTech: [this.editing?.expiringTech ?? 0, [Validators.required, Validators.min(0)]],
      expiringPremium: [
        this.editing?.expiringPremium ?? 0,
        [Validators.required, Validators.min(0)],
      ],
      renewalToTech: [this.editing?.renewalToTech ?? 0, [Validators.required, Validators.min(0)]],
      renewalTech: [this.editing?.renewalTech ?? 0, [Validators.required, Validators.min(0)]],
      premium: [this.editing?.premium ?? 0, [Validators.required, Validators.min(1)]],
      lossRatio: [
        this.editing?.lossRatio ?? (null as number | null),
        [Validators.min(0), Validators.max(200)],
      ],
    },
    { validators: [policyDatesValidator] },
  );

  constructor() {
    // Normalise the policy number as the user types (async validation sees the final value).
    this.form.controls.policyNo.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const upper = value.toUpperCase();
      if (upper !== value) this.form.controls.policyNo.setValue(upper, { emitEvent: false });
    });
  }

  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    // A taken number is reported as soon as the server answers, not only on blur.
    const asyncFeedback = control.dirty && control.hasError('policyNoTaken');
    return control.invalid && (control.touched || this.submitted() || asyncFeedback);
  }

  protected showDatesError(): boolean {
    const touched = this.form.controls.effective.touched || this.form.controls.expiration.touched;
    return !!this.form.errors && (touched || this.submitted());
  }

  protected close(): void {
    if (!this.saving()) this.dialogRef.close();
  }

  protected submit(): void {
    this.submitted.set(true);
    this.submitError.set(null);
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }

    const draft = this.toDraft();
    this.saving.set(true);
    this.dialogRef.disableClose = true;
    this.form.disable({ emitEvent: false });

    // The table is updated immediately (optimistic); the dialog waits for confirmation.
    // Closing is disabled while saving, and the subscription is deliberately not bound to
    // the dialog's lifetime: cancelling the request would skip the store's rollback.
    this.store.savePolicy(draft, this.editing ?? undefined).subscribe({
      next: (saved) => {
        this.toasts.success(`Policy ${saved.policyNo} ${this.editing ? 'updated' : 'added'}.`);
        this.dialogRef.disableClose = false;
        this.dialogRef.close(saved);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.dialogRef.disableClose = false;
        this.form.enable({ emitEvent: false });
        this.submitError.set(
          `${errorMessage(error)} Changes were rolled back — you can try again.`,
        );
      },
    });
  }

  private toDraft(): PolicyDraft {
    const value = this.form.getRawValue();
    const money = Object.fromEntries(
      MONEY_FIELDS.map((key) => [key, Number(value[key]) || 0]),
    ) as Pick<PolicyDraft, (typeof MONEY_FIELDS)[number]>;
    return {
      policyNo: value.policyNo.trim().toUpperCase(),
      lob: value.lob as PolicyLine,
      status: value.status,
      effective: value.effective || null,
      expiration: value.expiration || null,
      lossRatio:
        value.lossRatio === null || (value.lossRatio as unknown) === ''
          ? null
          : Number(value.lossRatio),
      ...money,
    };
  }

  private focusFirstInvalid(): void {
    setTimeout(() => {
      this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  }
}
