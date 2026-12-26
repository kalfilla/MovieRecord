import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_UI_PREFERENCES } from '../models/manager.models';
import {
  CUSTOM_THEMES_STORAGE_KEY,
  applyPreferencesToDom,
  isSafeCssTokenValue,
  sanitizePreferences,
  sanitizePreferencesPatch,
} from './preferences.utils';

function createDomStub() {
  const props = new Map<string, string>();
  const classes = new Set<string>();
  const root = {
    dataset: {} as Record<string, string>,
    lang: '',
    style: {
      setProperty(key: string, value: string) {
        props.set(key, value);
      },
      removeProperty(key: string) {
        props.delete(key);
      },
    },
    classList: {
      toggle(token: string, force?: boolean) {
        const shouldAdd = force ?? !classes.has(token);
        if (shouldAdd) {
          classes.add(token);
        } else {
          classes.delete(token);
        }
        return shouldAdd;
      },
      contains(token: string) {
        return classes.has(token);
      },
    },
  };
  return { root: root as unknown as HTMLElement, props, classes };
}

function createStorageStub(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
    removeItem(key: string) {
      data.delete(key);
    },
  };
}

describe('preferences.utils', () => {
  describe('sanitizePreferences', () => {
    it('returns fallback for null, primitives, and arrays', () => {
      assert.deepEqual(sanitizePreferences(null), DEFAULT_UI_PREFERENCES);
      assert.deepEqual(sanitizePreferences('invalid'), DEFAULT_UI_PREFERENCES);
      assert.deepEqual(sanitizePreferences([]), DEFAULT_UI_PREFERENCES);
    });

    it('migrates legacy comfy density to compact', () => {
      const result = sanitizePreferences({ density: 'comfy' });
      assert.equal(result.density, 'compact');
    });

    it('rejects invalid identifiers and keeps fallback values', () => {
      const result = sanitizePreferences({
        theme: 'DARK;color:red',
        density: '../evil',
        headerSize: 'UPPER',
        language: 'fr',
        headerScrollShrink: 'yes',
        sidebarCollapsed: 1,
      });
      assert.deepEqual(result, DEFAULT_UI_PREFERENCES);
    });

    it('accepts valid custom theme ids, locales, and booleans', () => {
      const result = sanitizePreferences({
        theme: 'custom-starfield-nebula',
        density: 'spacious',
        headerSize: 'short',
        headerScrollShrink: false,
        sidebarCollapsed: true,
        language: 'ca',
      });
      assert.deepEqual(result, {
        theme: 'custom-starfield-nebula',
        density: 'spacious',
        headerSize: 'short',
        headerScrollShrink: false,
        sidebarCollapsed: true,
        language: 'ca',
      });
    });
  });

  describe('sanitizePreferencesPatch', () => {
    it('migrates comfy to compact and omits invalid keys', () => {
      const patch = sanitizePreferencesPatch({
        density: 'comfy' as never,
        theme: 'bad theme!' as never,
        headerSize: 'tall',
        language: 'es',
      });
      assert.deepEqual(patch, {
        density: 'compact',
        headerSize: 'tall',
        language: 'es',
      });
    });
  });

  describe('isSafeCssTokenValue', () => {
    it('allows hex, rgb, rgba, var, and calc values', () => {
      assert.equal(isSafeCssTokenValue('#0b1018'), true);
      assert.equal(isSafeCssTokenValue('#fff'), true);
      assert.equal(isSafeCssTokenValue('rgb(11, 16, 24)'), true);
      assert.equal(isSafeCssTokenValue('rgba(34, 211, 238, 0.25)'), true);
      assert.equal(isSafeCssTokenValue('var(--mr-accent)'), true);
      assert.equal(isSafeCssTokenValue('calc(1rem + 2px)'), true);
    });

    it('rejects injection characters, functions, comments, empty, and >128 char values', () => {
      assert.equal(isSafeCssTokenValue(''), false);
      assert.equal(isSafeCssTokenValue('   '), false);
      assert.equal(isSafeCssTokenValue('#000; background: red'), false);
      assert.equal(isSafeCssTokenValue('#000 { color: red }'), false);
      assert.equal(isSafeCssTokenValue('url(https://evil.example/bg.png)'), false);
      assert.equal(isSafeCssTokenValue('URL (javascript:alert(1))'), false);
      assert.equal(isSafeCssTokenValue('expression(alert(1))'), false);
      assert.equal(isSafeCssTokenValue('EXPRESSION (alert(1))'), false);
      assert.equal(isSafeCssTokenValue('#000\\003b'), false);
      assert.equal(isSafeCssTokenValue('#000 /* comment */'), false);
      assert.equal(isSafeCssTokenValue('a'.repeat(129)), false);
      assert.equal(isSafeCssTokenValue('a'.repeat(128)), true);
    });
  });

  describe('applyPreferencesToDom', () => {
    it('injects safe custom theme tokens and cleans them up when switching away', () => {
      const originalStorage = globalThis.localStorage;
      const customThemes = [
        {
          id: 'custom-nebula',
          name: 'Nebula',
          tokens: {
            '--mr-bg': '#0b1018',
            '--mr-accent': '#22d3ee',
            '--mr-unsafe': 'url(https://evil.example/x)',
            '--mr-comment': '#fff /* bad */',
            '--other-prop': '#111111',
          },
        },
      ];

      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: createStorageStub({
          [CUSTOM_THEMES_STORAGE_KEY]: JSON.stringify(customThemes),
        }),
      });

      try {
        const { root, props, classes } = createDomStub();

        applyPreferencesToDom(
          {
            ...DEFAULT_UI_PREFERENCES,
            theme: 'custom-nebula',
            density: 'compact',
            headerSize: 'short',
            language: 'es',
          },
          root,
        );

        assert.equal(root.dataset['theme'], 'custom-nebula');
        assert.equal(root.dataset['density'], 'compact');
        assert.equal(root.dataset['headerSize'], 'short');
        assert.equal(root.lang, 'es');
        assert.equal(props.get('--mr-bg'), '#0b1018');
        assert.equal(props.get('--mr-accent'), '#22d3ee');
        assert.equal(props.has('--mr-unsafe'), false);
        assert.equal(props.has('--mr-comment'), false);
        assert.equal(props.has('--other-prop'), false);

        applyPreferencesToDom(
          {
            ...DEFAULT_UI_PREFERENCES,
            theme: 'dark',
          },
          root,
        );

        assert.equal(root.dataset['theme'], 'dark');
        assert.equal(props.size, 0);
        assert.equal(classes.has('mr-dark-theme'), true);
      } finally {
        Object.defineProperty(globalThis, 'localStorage', {
          configurable: true,
          value: originalStorage,
        });
      }
    });
  });
});
