import { Component, computed } from '@angular/core';

@Component({
  selector: 'mr-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private readonly currentYear = new Date().getFullYear();

  protected readonly copyrightYears = computed(() =>
    this.currentYear > 2026 ? `2026–${this.currentYear}` : '2026',
  );
}
