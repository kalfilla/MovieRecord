import { Component, input } from '@angular/core';

@Component({
  selector: 'mr-page-heading',
  templateUrl: './page-heading.html',
  styleUrl: './page-heading.css',
})
export class PageHeading {
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
