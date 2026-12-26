import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {}
