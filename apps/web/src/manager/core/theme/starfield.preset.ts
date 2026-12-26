import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Starfield × MovieRecord PrimeNG v22 preset.
 * Maps PrimeNG semantic tokens directly onto `--mr-*` CSS custom properties
 * so all 9 Starfield themes + `system` and density v3 (`compact`/`standard`/`spacious`)
 * stay in sync without regenerating PrimeNG stylesheets.
 */
export const StarfieldPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: 'color-mix(in srgb, var(--mr-accent) 12%, white)',
      100: 'color-mix(in srgb, var(--mr-accent) 24%, white)',
      200: 'color-mix(in srgb, var(--mr-accent) 42%, white)',
      300: 'color-mix(in srgb, var(--mr-accent) 62%, white)',
      400: 'color-mix(in srgb, var(--mr-accent) 82%, white)',
      500: 'var(--mr-accent)',
      600: 'color-mix(in srgb, var(--mr-accent) 88%, black)',
      700: 'color-mix(in srgb, var(--mr-accent) 74%, black)',
      800: 'color-mix(in srgb, var(--mr-accent) 60%, black)',
      900: 'color-mix(in srgb, var(--mr-accent) 46%, black)',
      950: 'color-mix(in srgb, var(--mr-accent) 32%, black)',
    },
    formField: {
      borderRadius: 'var(--mr-radius-sm, 6px)',
    },
    content: {
      borderRadius: 'var(--mr-radius-md, 10px)',
    },
    colorScheme: {
      light: {
        surface: {
          0: 'var(--mr-surface-raised, #ffffff)',
          50: 'var(--mr-surface-sunken, #f4f6f8)',
          100: 'var(--mr-bg, #eef1f5)',
          200: 'var(--mr-border, #d8dee6)',
          300: 'var(--mr-border-strong, #c1cad6)',
          400: 'var(--mr-text-muted, #64748b)',
          500: 'var(--mr-text-muted, #475569)',
          600: 'var(--mr-text, #334155)',
          700: 'var(--mr-text, #1e293b)',
          800: 'var(--mr-text, #0f172a)',
          900: 'var(--mr-text, #0b1120)',
          950: 'var(--mr-text, #050914)',
        },
        primary: {
          color: 'var(--mr-accent)',
          contrastColor: 'var(--mr-on-accent, #ffffff)',
          hoverColor: 'var(--mr-accent-hover, var(--mr-accent))',
          activeColor: 'var(--mr-accent-hover, var(--mr-accent))',
        },
      },
      dark: {
        surface: {
          0: 'var(--mr-text, #f1f5f9)',
          50: 'var(--mr-text, #e2e8f0)',
          100: 'var(--mr-text-muted, #cbd5e1)',
          200: 'var(--mr-text-muted, #94a3b8)',
          300: 'var(--mr-border-strong, #475569)',
          400: 'var(--mr-border-strong, #334155)',
          500: 'var(--mr-border, #283448)',
          600: 'var(--mr-surface-overlay, #1e293b)',
          700: 'var(--mr-surface-raised, #182233)',
          800: 'var(--mr-surface, #131b29)',
          900: 'var(--mr-bg, #0d131f)',
          950: 'var(--mr-surface-sunken, #090d16)',
        },
        primary: {
          color: 'var(--mr-accent)',
          contrastColor: 'var(--mr-on-accent, #0b1120)',
          hoverColor: 'var(--mr-accent-hover, var(--mr-accent))',
          activeColor: 'var(--mr-accent-hover, var(--mr-accent))',
        },
      },
    },
  },
});
