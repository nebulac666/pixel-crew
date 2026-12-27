// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
import { describe, expect, it } from 'vitest';
import { collectKeys } from '../../scripts/i18n-check';
import { EN } from '../../shared/locales/en';
import { ES } from '../../shared/locales/es';
import { FR } from '../../shared/locales/fr';
import { PT_BR } from '../../shared/locales/pt-BR';

const DICTIONARIES = { en: EN, es: ES, fr: FR, 'pt-BR': PT_BR } as const;

describe('cobertura dos dicionários', () => {
  const expected = [...collectKeys().keys()].sort();
  for (const [lang, dict] of Object.entries(DICTIONARIES)) {
    it(`${lang}: cobre todos os textos usados e não tem chaves obsoletas`, () => {
      expect(Object.keys(dict).sort()).toEqual(expected);
    });
  }
});
