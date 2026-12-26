import { Component, inject } from '@angular/core';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';

export interface BreadcrumbItem {
  key: string;
  label: string;
  current?: boolean;
}

@Component({
  selector: 'mr-breadcrumbs',
  templateUrl: './breadcrumbs.html',
  styleUrl: './breadcrumbs.css',
})
export class Breadcrumbs {
  protected readonly breadcrumbs = inject(BreadcrumbsService);
}
