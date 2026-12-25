(function () {
  'use strict';
  const NS = (window.__MR_MASTERS__ = window.__MR_MASTERS__ || {});

  const STORAGE_KEY = 'mr.proto.masters';
  const PAGE_SIZES = [10, 25, 50, 100];

  const DEFAULT_DATA = {
    consoles: [
      {
        id: 'con-snes',
        code: 'SNES',
        name: 'SNES',
        description: 'Super Nintendo Entertainment System (16-bit).',
        active: true,
      },
      {
        id: 'con-nes',
        code: 'NES',
        name: 'NES',
        description: 'Nintendo Entertainment System (8-bit).',
        active: true,
      },
      {
        id: 'con-gba',
        code: 'GBA',
        name: 'GBA',
        description: 'Game Boy Advance portátil (32-bit).',
        active: true,
      },
      {
        id: 'con-n64',
        code: 'N64',
        name: 'N64',
        description: 'Nintendo 64 (64-bit).',
        active: true,
      },
      {
        id: 'con-ps1',
        code: 'PS1',
        name: 'PS1',
        description: 'PlayStation original (CD-ROM).',
        active: true,
      },
      {
        id: 'con-switch',
        code: 'SWITCH',
        name: 'Switch',
        description: 'Nintendo Switch híbrida.',
        active: true,
      },
    ],
    accessGroups: [
      {
        id: 'ag-family',
        code: 'FAMILIA',
        name: 'Familia',
        description: 'Grupo estándar para miembros del hogar. Asignable a usuarios y bibliotecas.',
        active: true,
      },
      {
        id: 'ag-kids',
        code: 'INFANTIL',
        name: 'Infantil',
        description: 'Contenido apto para menores y bibliotecas supervisadas.',
        active: true,
      },
      {
        id: 'ag-guest',
        code: 'INVITADO',
        name: 'Invitado',
        description: 'Acceso temporal y limitado a bibliotecas marcadas como compartidas.',
        active: true,
      },
    ],
    sidecarExtensions: [
      {
        id: 'sc-srt',
        code: '.SRT',
        name: 'SubRip (.srt)',
        description: 'Subtítulos en texto plano.',
        active: true,
      },
      {
        id: 'sc-ass',
        code: '.ASS',
        name: 'Advanced SubStation (.ass)',
        description: 'Subtítulos con estilo y posicionamiento.',
        active: true,
      },
      {
        id: 'sc-ssa',
        code: '.SSA',
        name: 'SubStation Alpha (.ssa)',
        description: 'Subtítulos clásicos SSA.',
        active: true,
      },
      {
        id: 'sc-sub',
        code: '.SUB',
        name: 'MicroDVD / VobSub (.sub)',
        description: 'Subtítulos de imagen o texto.',
        active: true,
      },
      {
        id: 'sc-idx',
        code: '.IDX',
        name: 'VobSub Index (.idx)',
        description: 'Índice auxiliar para subtítulos .sub.',
        active: true,
      },
      {
        id: 'sc-vtt',
        code: '.VTT',
        name: 'WebVTT (.vtt)',
        description: 'Subtítulos web para reproducción en navegador.',
        active: true,
      },
      {
        id: 'sc-nfo',
        code: '.NFO',
        name: 'Metadata NFO (.nfo)',
        description: 'Fichero auxiliar de metadatos XML/texto.',
        active: true,
      },
      {
        id: 'sc-xml',
        code: '.XML',
        name: 'Metadata XML (.xml)',
        description: 'Metadatos estructurados XML.',
        active: true,
      },
      {
        id: 'sc-txt',
        code: '.TXT',
        name: 'Plain Text (.txt)',
        description: 'Notas y ficheros de texto auxiliares.',
        active: true,
      },
      {
        id: 'sc-jpg',
        code: '.JPG',
        name: 'JPEG Image (.jpg)',
        description: 'Carátula o fanart auxiliar JPEG.',
        active: true,
      },
      {
        id: 'sc-png',
        code: '.PNG',
        name: 'PNG Image (.png)',
        description: 'Carátula o logotipo auxiliar PNG.',
        active: true,
      },
      {
        id: 'sc-webp',
        code: '.WEBP',
        name: 'WebP Image (.webp)',
        description: 'Carátula o miniatura auxiliar WebP.',
        active: true,
      },
    ],
  };


  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Array.isArray(parsed.consoles) &&
          Array.isArray(parsed.accessGroups)
        ) {
          if (!Array.isArray(parsed.sidecarExtensions) || !parsed.sidecarExtensions.length) {
            parsed.sidecarExtensions = JSON.parse(JSON.stringify(DEFAULT_DATA.sidecarExtensions));
            saveStore(parsed);
          }
          return parsed;
        }
      }
    } catch (_e) {
      // fallback to defaults
    }
    const seed = cloneDefaults();
    saveStore(seed);
    return seed;
  }

  function saveStore(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_e) {
      // ignore storage errors
    }
  }


  Object.assign(NS, {
    STORAGE_KEY,
    PAGE_SIZES,
    DEFAULT_DATA,
    cloneDefaults,
    loadStore,
    saveStore,
  });
})();
