import { Component, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

export interface BreadcrumbItem {
  label: string;
  key: string;
  current?: boolean;
}

@Component({
  selector: 'mr-breadcrumbs',
  imports: [Icon],
  templateUrl: './breadcrumbs.html',
  styleUrl: './breadcrumbs.scss',
})
export class Breadcrumbs {
  readonly items = input.required<readonly BreadcrumbItem[]>();
  readonly ariaLabel = input('Breadcrumb');
  readonly selected = output<string>();
}
