import { Component, computed, input } from '@angular/core';
import { FeedbackTone } from '../../core/models/manager.models';
import { Icon, IconName } from '../icon/icon';

const TONE_ICONS: Record<FeedbackTone, IconName> = {
  info: 'info',
  warning: 'warning',
  error: 'errorCircle',
  success: 'checkCircle',
};

@Component({
  selector: 'mr-feedback',
  imports: [Icon],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
})
export class Feedback {
  readonly tone = input<FeedbackTone>('info');
  protected readonly glyph = computed(() => TONE_ICONS[this.tone()]);
}
