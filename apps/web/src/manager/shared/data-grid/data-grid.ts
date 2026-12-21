import { Component, computed, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

/** Server-paginated grid shell (zero-based wire page, one-based UI display). */
@Component({
  selector: 'mr-data-grid',
  imports: [Icon],
  template: `
    <div class="mr-grid-card">
      <div class="mr-grid-scroll">
        <ng-content />
      </div>
      @if (totalPages() > 0 || totalElements() > 0) {
        <div class="mr-paginator">
          <div class="mr-paginator__summary">
            <span>{{ pageSummary() }}</span>
            <span class="mr-paginator__sep" aria-hidden="true">·</span>
            <span>{{ totalSummary() }}</span>
          </div>
          <div class="mr-paginator__controls">
            <button
              type="button"
              class="btn btn--sm"
              [disabled]="disabled() || pageIndex() <= 0"
              (click)="pageChange.emit(pageIndex() - 1)"
            >
              <mr-icon name="chevronLeft" [size]="15" />
              <span>{{ previousLabel() }}</span>
            </button>
            <button
              type="button"
              class="btn btn--sm"
              [disabled]="disabled() || pageIndex() + 1 >= totalPages()"
              (click)="pageChange.emit(pageIndex() + 1)"
            >
              <span>{{ nextLabel() }}</span>
              <mr-icon name="chevronRight" [size]="15" />
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .mr-grid-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
    }
    .mr-grid-scroll {
      overflow-x: auto;
    }
    .mr-paginator {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-top: 1px solid var(--line);
      background: var(--panel);
      font-size: 0.86rem;
      color: var(--muted);
    }
    .mr-paginator__summary {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      font-variant-numeric: tabular-nums;
    }
    .mr-paginator__controls {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
  `,
})
export class DataGrid {
  readonly pageIndex = input(0);
  readonly totalPages = input(0);
  readonly totalElements = input(0);
  readonly disabled = input(false);
  readonly pageLabelTemplate = input('Page {page} of {total}');
  readonly totalLabelTemplate = input('{count} total');
  readonly previousLabel = input('Previous');
  readonly nextLabel = input('Next');
  readonly pageChange = output<number>();

  protected readonly pageSummary = computed(() => {
    const total = Math.max(this.totalPages(), 1);
    const current = Math.min(this.pageIndex() + 1, total);
    return this.pageLabelTemplate()
      .replace('{page}', String(current))
      .replace('{total}', String(total));
  });

  protected readonly totalSummary = computed(() =>
    this.totalLabelTemplate().replace('{count}', String(this.totalElements())),
  );
}
