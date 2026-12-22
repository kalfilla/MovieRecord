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
  templateUrl: './dialog.html',
  styleUrl: './dialog.scss',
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
