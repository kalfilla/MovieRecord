import { Injectable, computed, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';

export interface BreadcrumbItem {
  key: string;
  label: string;
  current?: boolean;
}

@Injectable({ providedIn: 'root' })
export class BreadcrumbsService {
  private readonly itemsState = signal<readonly BreadcrumbItem[]>([]);
  private handler: ((key: string) => void | Promise<void>) | null = null;

  readonly items = this.itemsState.asReadonly();

  readonly homeItem: MenuItem = {
    icon: 'pi pi-home',
    command: () => this.handleSelect('home'),
  };

  readonly menuItems = computed<MenuItem[]>(() =>
    this.itemsState()
      .filter((item) => item.key !== 'home')
      .map((item) => ({
        label: item.label,
        disabled: Boolean(item.current),
        command: item.current ? undefined : () => this.handleSelect(item.key),
      })),
  );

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
