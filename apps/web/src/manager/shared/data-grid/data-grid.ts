import { Component, computed, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

/** Server-paginated grid shell (zero-based wire page, one-based UI display). */
@Component({
  selector: 'mr-data-grid',
  imports: [Icon],
  templateUrl: './data-grid.html',
  styleUrl: './data-grid.scss',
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
