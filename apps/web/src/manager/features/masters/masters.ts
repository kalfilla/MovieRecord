import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-masters',
  imports: [PageHeading, TabsModule, TableModule, TagModule],
  templateUrl: './masters.html',
  styleUrl: './masters.css',
})
export class Masters {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly contentTypes = signal([
    { code: 'FILM', label: 'Films / Películas' },
    { code: 'SERIES', label: 'Series' },
    { code: 'ANIME', label: 'Anime' },
    { code: 'DOC', label: 'Documentaries' },
    { code: 'GAME', label: 'Games' },
  ]);

  protected readonly platforms = signal([
    { code: 'NES', label: 'Nintendo Entertainment System' },
    { code: 'SNES', label: 'Super Nintendo' },
    { code: 'GBA', label: 'Game Boy Advance' },
    { code: 'PS1', label: 'PlayStation' },
  ]);

  protected readonly sidecars = signal([
    { code: 'NFO', label: '.nfo (Kodi metadata)' },
    { code: 'SRT', label: '.srt (Subtitles)' },
    { code: 'ASS', label: '.ass (Styled Subtitles)' },
    { code: 'JPG', label: 'poster.jpg / fanart.jpg' },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'masters', label: 'Masters', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }
}
