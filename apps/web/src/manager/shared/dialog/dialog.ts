import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  booleanAttribute,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { toAbsoluteUrl } from '../routing/deep-link';

/** Native <dialog> shell with Escape handling, copyable share URL, and focus restoration. */
@Component({
  selector: 'mr-dialog',
  imports: [Icon],
  template: `
    <dialog
      #dialogEl
      class="mr-dialog"
      [attr.aria-labelledby]="titleId"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
    >
      <header class="mr-dialog__header">
        <h2 [id]="titleId">{{ title() }}</h2>
        <div class="mr-dialog__header-actions">
          @if (shareUrl()) {
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              (click)="copyLink()"
              [attr.aria-label]="copied() ? copiedLabel() : copyLabel()"
            >
              <mr-icon [name]="copied() ? 'check' : 'copy'" [size]="15" />
              <span>{{ copied() ? copiedLabel() : copyLabel() }}</span>
            </button>
          }
          <button
            type="button"
            class="btn btn--icon btn--ghost"
            (click)="close.emit()"
            [attr.aria-label]="closeLabel()"
          >
            <mr-icon name="close" [size]="18" />
          </button>
        </div>
      </header>
      <div class="mr-dialog__body">
        <ng-content />
      </div>
      @if (showFooter()) {
        <footer class="mr-dialog__footer">
          <ng-content select="[footer]" />
        </footer>
      }
    </dialog>
  `,
  styles: `
    dialog.mr-dialog {
      width: min(560px, calc(100vw - 2rem));
      max-height: calc(100vh - 3rem);
      padding: 0;
      border: 1px solid var(--line-strong);
      border-radius: var(--radius);
      background: var(--panel);
      color: var(--text);
      box-shadow: 0 24px 64px rgb(0 0 0 / 45%);
      overflow: hidden;
    }
    dialog.mr-dialog::backdrop {
      background: var(--backdrop);
      backdrop-filter: blur(2px);
    }
    .mr-dialog__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--line);
      background: var(--panel);
    }
    h2 {
      margin: 0;
      font-size: 1.15rem;
      line-height: 1.3;
    }
    .mr-dialog__header-actions {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .mr-dialog__body {
      padding: 1.25rem;
      overflow-y: auto;
      max-height: calc(100vh - 12rem);
    }
    .mr-dialog__footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.5rem;
      padding: 0.85rem 1.25rem;
      border-top: 1px solid var(--line);
      background: var(--panel);
    }
  `,
})
export class Dialog implements AfterViewInit, OnDestroy {
  private readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly previousFocus: HTMLElement | null =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  private copiedTimer: number | null = null;

  protected readonly titleId = `mr-dialog-title-${Math.random().toString(36).slice(2, 9)}`;
  protected readonly copied = signal(false);

  readonly title = input.required<string>();
  readonly shareUrl = input<string | null>(null);
  readonly copyLabel = input('Copy link');
  readonly copiedLabel = input('Link copied');
  readonly closeLabel = input('Close');
  readonly showFooter = input(false, { transform: booleanAttribute });
  readonly close = output<void>();

  ngAfterViewInit(): void {
    const el = this.dialogEl().nativeElement;
    if (!el.open) {
      el.showModal();
    }
  }

  ngOnDestroy(): void {
    if (this.copiedTimer !== null) {
      window.clearTimeout(this.copiedTimer);
    }
    const el = this.dialogEl().nativeElement;
    if (el.open) {
      el.close();
    }
    this.previousFocus?.focus();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    const el = this.dialogEl().nativeElement;
    if (event.target === el) {
      this.close.emit();
    }
  }

  protected async copyLink(): Promise<void> {
    const url = this.shareUrl();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(url));
      this.copied.set(true);
      if (this.copiedTimer !== null) {
        window.clearTimeout(this.copiedTimer);
      }
      this.copiedTimer = window.setTimeout(() => this.copied.set(false), 1800);
    } catch {
      this.copied.set(false);
    }
  }
}
