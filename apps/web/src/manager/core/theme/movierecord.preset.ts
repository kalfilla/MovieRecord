import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * MovieRecord PrimeNG v22 preset.
 * Maps PrimeNG top-level semantic and component tokens directly onto `--mr-*`
 * CSS custom properties so all 9 MovieRecord themes + `system` and density v3
 * (`compact`/`standard`/`spacious`) stay in sync without `light-dark()` mismatches.
 */
export const MovieRecordPreset = definePreset(Aura, {
  semantic: {
    typography: {
      fontFamily: 'var(--mr-font-sans)',
    },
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
    content: {
      background: 'var(--mr-surface)',
      hoverBackground: 'var(--mr-state-hover)',
      borderColor: 'var(--mr-border)',
      color: 'var(--mr-text)',
      hoverColor: 'var(--mr-text)',
      borderRadius: 'var(--mr-radius)',
    },
    text: {
      color: 'var(--mr-text)',
      hoverColor: 'var(--mr-text)',
      mutedColor: 'var(--mr-text-muted)',
      hoverMutedColor: 'var(--mr-text)',
    },
    formField: {
      background: 'var(--mr-surface-sunken)',
      disabledBackground: 'var(--mr-surface-sunken)',
      filledBackground: 'var(--mr-surface-sunken)',
      filledHoverBackground: 'var(--mr-surface-raised)',
      filledFocusBackground: 'var(--mr-surface-sunken)',
      borderColor: 'var(--mr-border)',
      hoverBorderColor: 'var(--mr-border-strong)',
      focusBorderColor: 'var(--mr-accent)',
      invalidBorderColor: 'var(--mr-error)',
      color: 'var(--mr-text)',
      disabledColor: 'var(--mr-text-muted)',
      placeholderColor: 'var(--mr-text-muted)',
      borderRadius: 'var(--mr-radius-sm)',
    },
    overlay: {
      select: {
        background: 'var(--mr-surface-overlay)',
        borderColor: 'var(--mr-border-strong)',
        color: 'var(--mr-text)',
      },
      popover: {
        background: 'var(--mr-surface-overlay)',
        borderColor: 'var(--mr-border-strong)',
        color: 'var(--mr-text)',
      },
      modal: {
        background: 'var(--mr-surface-overlay)',
        borderColor: 'var(--mr-border-strong)',
        color: 'var(--mr-text)',
      },
    },
    list: {
      option: {
        focusBackground: 'var(--mr-state-hover)',
        selectedBackground: 'var(--mr-state-selected)',
        selectedFocusBackground: 'var(--mr-state-selected)',
        color: 'var(--mr-text)',
        focusColor: 'var(--mr-text)',
        selectedColor: 'var(--mr-accent)',
        selectedFocusColor: 'var(--mr-accent)',
      },
    },
    colorScheme: {
      light: {
        primary: {
          color: 'var(--mr-accent)',
          contrastColor: 'var(--mr-on-accent, #ffffff)',
          hoverColor: 'var(--mr-accent-hover, var(--mr-accent))',
          activeColor: 'var(--mr-accent-hover, var(--mr-accent))',
        },
      },
      dark: {
        primary: {
          color: 'var(--mr-accent)',
          contrastColor: 'var(--mr-on-accent, #0b1120)',
          hoverColor: 'var(--mr-accent-hover, var(--mr-accent))',
          activeColor: 'var(--mr-accent-hover, var(--mr-accent))',
        },
      },
    },
  },
  components: {
    datatable: {
      headerCell: {
        background: 'var(--mr-surface-raised)',
        color: 'var(--mr-text-muted)',
        borderColor: 'var(--mr-border-strong)',
      },
      row: {
        background: 'var(--mr-surface)',
        hoverBackground: 'var(--mr-state-hover)',
        color: 'var(--mr-text)',
      },
      bodyCell: {
        borderColor: 'var(--mr-border)',
      },
      footerCell: {
        background: 'var(--mr-surface-raised)',
        color: 'var(--mr-text-muted)',
        borderColor: 'var(--mr-border)',
      },
      paginatorTop: {
        borderColor: 'var(--mr-border)',
      },
      paginatorBottom: {
        borderColor: 'var(--mr-border)',
      },
    },
    card: {
      root: {
        background: 'var(--mr-surface)',
        color: 'var(--mr-text)',
        borderRadius: 'var(--mr-radius)',
        shadow: 'var(--mr-shadow-card, none)',
      },
    },
    tabs: {
      tablist: {
        background: 'transparent',
        borderColor: 'var(--mr-border)',
      },
      tab: {
        background: 'transparent',
        hoverBackground: 'var(--mr-state-hover)',
        activeBackground: 'transparent',
        color: 'var(--mr-text-muted)',
        hoverColor: 'var(--mr-text)',
        activeColor: 'var(--mr-accent)',
        borderColor: 'transparent',
        hoverBorderColor: 'var(--mr-border-strong)',
        activeBorderColor: 'var(--mr-accent)',
      },
      tabpanel: {
        background: 'transparent',
        color: 'var(--mr-text)',
      },
    },
    button: {
      root: {
        borderRadius: 'var(--mr-radius-sm)',
      },
    },
  },
});
