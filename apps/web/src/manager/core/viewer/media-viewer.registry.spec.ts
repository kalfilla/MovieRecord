import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MediaKind, MediaViewerRegistry } from './media-viewer.registry';

describe('MediaViewerRegistry', () => {
  it('exposes built-in definitions for video, audio, markdown, and game', () => {
    const registry = new MediaViewerRegistry();
    const kinds: MediaKind[] = ['video', 'audio', 'markdown', 'game'];

    for (const kind of kinds) {
      const def = registry.all().find((d) => d.kind === kind);
      assert.ok(def, `expected definition for ${kind}`);
      assert.equal(def.kind, kind);
      assert.ok(def.extensions.length > 0);
    }
  });

  it('returns undefined when looking up an unknown media kind', () => {
    const registry = new MediaViewerRegistry();
    const unknown = registry.all().find((d) => (d.kind as string) === 'unknown');
    assert.equal(unknown, undefined);
  });

  it('allows registering and replacing a definition by kind', () => {
    const registry = new MediaViewerRegistry();
    const initialCount = registry.all().length;

    registry.register({
      kind: 'markdown',
      label: 'Markdown v2',
      icon: 'pi pi-file',
      extensions: ['.md', '.mdx'],
      description: 'Updated markdown viewer.',
    });

    assert.equal(registry.all().length, initialCount);
    const updated = registry.all().find((d) => d.kind === 'markdown');
    assert.equal(updated?.label, 'Markdown v2');
    assert.deepEqual(updated?.extensions, ['.md', '.mdx']);
  });
});
