import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../core/notifications/toast-service';
import { Message } from '../../../core/models/account-insights';
import { Badge } from '../../../shared/ui/badge';
import { Icon } from '../../../shared/ui/icon';
import { errorMessage } from '../../../shared/utils/load-state';
import { AccountDetailStore } from '../data/account-detail-store';

export const REPLY_MIN_LENGTH = 10;
export const REPLY_MAX_LENGTH = 2000;

@Component({
  selector: 'app-message-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, ReactiveFormsModule, Badge, Icon],
  styleUrl: './message-card.scss',
  host: { '[class.is-new]': 'message().status === "new"' },
  template: `
    <article class="message" [attr.aria-labelledby]="'msg-' + message().id">
      <h3 class="message__subject" [id]="'msg-' + message().id">
        @if (message().status === 'new') {
          <app-badge variant="label">NEW</app-badge>
        } @else if (message().status === 'responded') {
          <app-badge variant="label">Responded</app-badge>
        }
        {{ message().subject }}
      </h3>
      <p class="message__from">{{ message().from }} // {{ message().sentAt | date: 'MMM d' }}</p>
      <p class="message__body" [class.is-clamped]="message().status !== 'new'">
        {{ message().body }}
      </p>

      @if (message().attachments) {
        <p class="message__attachments">
          <app-icon name="paperclip" [size]="16" /> {{ message().attachments }} attachments
        </p>
      }

      <!-- Stays visible while a reply is in flight, even though the badge already
           shows "Responded" optimistically, so "Sending…" and failures are visible. -->
      @if (message().status !== 'responded' || replying()) {
        @if (!replying()) {
          <button
            type="button"
            class="btn btn--primary"
            [disabled]="!store.canEdit()"
            (click)="startReply()"
          >
            Reply
          </button>
        } @else {
          <form
            class="reply"
            [formGroup]="replyForm"
            (ngSubmit)="send()"
            [attr.aria-label]="'Reply to ' + message().subject"
          >
            <div class="field">
              <label class="field__label" [for]="'reply-' + message().id">Your reply</label>
              <textarea
                #replyInput
                class="field__control"
                [id]="'reply-' + message().id"
                formControlName="body"
                [attr.aria-invalid]="showError()"
                [attr.aria-describedby]="'reply-hint-' + message().id"
              ></textarea>
              <span class="field__hint" [id]="'reply-hint-' + message().id">
                @if (showError()) {
                  <span class="field__error">
                    @if (body.hasError('required')) {
                      Write a message before sending.
                    } @else if (body.hasError('minlength')) {
                      Reply must be at least {{ minLength }} characters.
                    } @else if (body.hasError('maxlength')) {
                      Reply must be at most {{ maxLength }} characters.
                    }
                  </span>
                } @else {
                  {{ body.value.length }}/{{ maxLength }}
                }
              </span>
            </div>
            @if (submitError()) {
              <p class="form-error" role="alert">{{ submitError() }}</p>
            }
            <div class="reply__actions">
              <button type="submit" class="btn btn--primary" [disabled]="sending()">
                @if (sending()) {
                  <span class="spinner" aria-hidden="true"></span> Sending…
                } @else {
                  Send reply
                }
              </button>
              <button
                type="button"
                class="btn btn--ghost"
                [disabled]="sending()"
                (click)="cancel()"
              >
                Cancel
              </button>
            </div>
          </form>
        }
      }
    </article>
  `,
})
export class MessageCard {
  readonly message = input.required<Message>();

  protected readonly store = inject(AccountDetailStore);
  private readonly toasts = inject(ToastService);
  private readonly replyInput = viewChild<ElementRef<HTMLTextAreaElement>>('replyInput');

  protected readonly minLength = REPLY_MIN_LENGTH;
  protected readonly maxLength = REPLY_MAX_LENGTH;
  protected readonly replying = signal(false);
  protected readonly sending = signal(false);
  protected readonly submitted = signal(false);
  protected readonly submitError = signal<string | null>(null);
  /** A FormGroup is what makes `(ngSubmit)` fire and prevents the native page submit. */
  protected readonly replyForm = new FormGroup({
    body: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(REPLY_MIN_LENGTH),
        Validators.maxLength(REPLY_MAX_LENGTH),
      ],
    }),
  });
  protected readonly body = this.replyForm.controls.body;

  protected showError(): boolean {
    return this.body.invalid && (this.body.touched || this.submitted());
  }

  protected startReply(): void {
    this.replying.set(true);
    setTimeout(() => this.replyInput()?.nativeElement.focus());
  }

  protected cancel(): void {
    this.replying.set(false);
    this.submitted.set(false);
    this.submitError.set(null);
    this.body.reset();
  }

  protected send(): void {
    this.submitted.set(true);
    if (this.body.invalid || this.sending()) {
      this.replyInput()?.nativeElement.focus();
      return;
    }
    const text = this.body.value.trim();
    this.sending.set(true);
    this.submitError.set(null);
    this.body.disable();
    // Deliberately not bound to this card's lifetime: cancelling the request would
    // skip the store's rollback. The HTTP call completes on its own.
    this.store.reply(this.message(), text).subscribe({
      next: () => {
        this.toasts.success(`Reply sent to ${this.message().from}.`);
        this.sending.set(false);
        this.body.enable();
        this.cancel();
      },
      error: (error: unknown) => {
        // The store already rolled the "Responded" status back.
        this.sending.set(false);
        this.body.enable();
        this.submitError.set(`${errorMessage(error)} Your draft was kept.`);
      },
    });
  }
}
