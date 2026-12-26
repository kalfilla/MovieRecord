import { Injectable, signal } from '@angular/core';

export type MediaKind = 'video' | 'audio' | 'markdown' | 'game';

export interface MediaViewerDefinition {
  kind: MediaKind;
  label: string;
  icon: string;
  extensions: readonly string[];
  description: string;
}

/**
 * Extensible registry mapping logical media kinds to viewer strategies.
 * Future formats (e.g. PDF, CBZ, EPUB) plug in via register() without rewriting ViewerComponent.
 */
@Injectable({ providedIn: 'root' })
export class MediaViewerRegistry {
  private readonly definitions = signal<readonly MediaViewerDefinition[]>([
    {
      kind: 'video',
      label: 'Video',
      icon: 'pi pi-video',
      extensions: ['.mp4', '.webm', '.mkv'],
      description: 'HTML5 / MIT player wired to HTTP Range (206 Partial Content) streaming.',
    },
    {
      kind: 'audio',
      label: 'Audio',
      icon: 'pi pi-volume-up',
      extensions: ['.mp3', '.ogg', '.flac', '.wav'],
      description: 'Browser-native audio player with Range seek support.',
    },
    {
      kind: 'markdown',
      label: 'Markdown',
      icon: 'pi pi-file-edit',
      extensions: ['.md', '.txt', '.nfo'],
      description: 'Safe plain-text / sanitized Markdown reader (zero raw innerHTML).',
    },
    {
      kind: 'game',
      label: 'Retro Game (Nostalgist)',
      icon: 'pi pi-discord',
      extensions: ['.nes', '.sfc', '.gba'],
      description: 'Opt-in isolated Nostalgist sandbox for user-provided homebrew ROMs.',
    },
  ]);

  readonly all = this.definitions.asReadonly();

  register(def: MediaViewerDefinition): void {
    this.definitions.update((list) => [...list.filter((d) => d.kind !== def.kind), def]);
  }
}
