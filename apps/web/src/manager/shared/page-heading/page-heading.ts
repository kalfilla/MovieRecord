import { Component, input } from '@angular/core';

@Component({
  selector: 'mr-page-heading',
  templateUrl: './page-heading.html',
  styleUrl: './page-heading.scss',
})
export class PageHeading {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly headingId = input<string | null>(null);
}
