import { Injectable, signal } from '@angular/core';
import { BreadcrumbItem } from '../../shared/breadcrumbs/breadcrumbs';

@Injectable({ providedIn: 'root' })
export class BreadcrumbsService {
  private readonly itemsState = signal<readonly BreadcrumbItem[]>([]);
  private handler: ((key: string) => void | Promise<void>) | null = null;

  readonly items = this.itemsState.asReadonly();

  setItems(
    items: readonly BreadcrumbItem[],
    onSelect?: (key: string) => void | Promise<void>,
  ): void {
    this.itemsState.set(items);
    this.handler = onSelect ?? null;
  }

  handleSelect(key: string): void {
    if (this.handler) {
      void this.handler(key);
    }
  }
}
