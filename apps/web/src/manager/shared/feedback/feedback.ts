import { Component, computed, input } from '@angular/core';
import { FeedbackTone } from '../../models';
import { Icon, IconName } from '../icon/icon';

const TONE_ICONS: Record<FeedbackTone, IconName> = {
  info: 'info',
  warning: 'warning',
  error: 'error',
  success: 'success',
};

@Component({
  selector: 'mr-feedback',
  imports: [Icon],
  template: `
    <div
      class="mr-feedback"
      [class]="'mr-feedback mr-feedback--' + tone()"
      [attr.role]="tone() === 'error' ? 'alert' : 'status'"
    >
      <mr-icon [name]="glyph()" [size]="18" />
      <div class="mr-feedback__body">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    .mr-feedback {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.75rem 1rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--panel);
      color: var(--text);
      font-size: 0.92rem;
      line-height: 1.45;
    }
    .mr-feedback__body {
      min-width: 0;
      flex: 1;
    }
    .mr-feedback--info {
      border-color: var(--info);
      background: var(--info-soft);
    }
    .mr-feedback--info mr-icon {
      color: var(--info);
    }
    .mr-feedback--warning {
      border-color: var(--warn);
      background: var(--warn-soft);
    }
    .mr-feedback--warning mr-icon {
      color: var(--warn);
    }
    .mr-feedback--error {
      border-color: var(--error);
      background: var(--error-soft);
    }
    .mr-feedback--error mr-icon {
      color: var(--error);
    }
    .mr-feedback--success {
      border-color: var(--success);
      background: var(--success-soft);
    }
    .mr-feedback--success mr-icon {
      color: var(--success);
    }
  `,
})
export class Feedback {
  readonly tone = input<FeedbackTone>('info');
  protected readonly glyph = computed(() => TONE_ICONS[this.tone()]);
}
