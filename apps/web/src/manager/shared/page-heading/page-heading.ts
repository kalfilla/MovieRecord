import { Component, input } from '@angular/core';

@Component({
  selector: 'mr-page-heading',
  template: `
    <div class="mr-page-heading">
      <div class="mr-page-heading__titles">
        <div class="mr-page-heading__row">
          <h1 [attr.id]="headingId()">{{ title() }}</h1>
          <ng-content select="[badge]" />
        </div>
        @if (subtitle()) {
          <p class="mr-page-heading__subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div class="mr-page-heading__actions">
        <ng-content select="[actions]" />
      </div>
    </div>
  `,
  styles: `
    .mr-page-heading {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem 1rem;
      margin-bottom: 1.25rem;
    }
    .mr-page-heading__titles {
      min-width: 0;
    }
    .mr-page-heading__row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }
    h1 {
      margin: 0;
      font-size: 1.5rem;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .mr-page-heading__subtitle {
      margin: 0.35rem 0 0;
      color: var(--muted);
      font-size: 0.94rem;
    }
    .mr-page-heading__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
  `,
})
export class PageHeading {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly headingId = input<string | null>(null);
}
