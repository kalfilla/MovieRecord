import { Component, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

export type BreadcrumbItem = {
  label: string;
  key: string;
  current?: boolean;
};

@Component({
  selector: 'mr-breadcrumbs',
  imports: [Icon],
  template: `
    <nav class="mr-breadcrumbs" [attr.aria-label]="ariaLabel()">
      <ol>
        @for (item of items(); track item.key; let last = $last) {
          <li>
            @if (last || item.current) {
              <span aria-current="page">{{ item.label }}</span>
            } @else {
              <button type="button" (click)="selected.emit(item.key)">{{ item.label }}</button>
            }
            @if (!last) {
              <mr-icon name="chevronRight" [size]="14" />
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .mr-breadcrumbs {
      margin-bottom: 1rem;
      font-size: 0.85rem;
      color: var(--muted);
    }
    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem;
    }
    li {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    button {
      background: transparent;
      border: 0;
      color: var(--muted);
      padding: 0.15rem 0.25rem;
      border-radius: 4px;
      cursor: pointer;
      font: inherit;
    }
    button:hover,
    button:focus-visible {
      color: var(--text);
      outline: 2px solid var(--focus);
      outline-offset: 1px;
    }
    span[aria-current='page'] {
      color: var(--text);
      font-weight: 500;
    }
  `,
})
export class Breadcrumbs {
  readonly items = input.required<readonly BreadcrumbItem[]>();
  readonly ariaLabel = input('Breadcrumb');
  readonly selected = output<string>();
}
