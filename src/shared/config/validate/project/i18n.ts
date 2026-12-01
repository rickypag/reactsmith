import type { Issue } from '../../../issues.js';
import { I18N_LIBRARIES } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { formatList } from '../helpers/format-list.js';
import { isPlainObject } from '../helpers/is-plain-object.js';
import { unknownSubKeys } from '../helpers/unknown-keys.js';

/** A language code: "en", "it", "pt-BR", "zh-Hant". */
export const LOCALE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

function isMessagesPath(value: unknown): boolean {
  return typeof value === 'string' && /^[^{}]*\{locale\}\.json$/.test(value) && !value.startsWith('/') && !value.split('/').includes('..');
}

/** Translations: a supported library, the message files with "{locale}" in their name, and the default language. */
export function validateI18n(value: unknown): Issue[] {
  if (value === undefined) return [];

  if (!isPlainObject(value)) {
    return [configError('"i18n" must be an object such as { "library": "next-intl", "messages": "messages/{locale}.json", "defaultLocale": "en" }.')];
  }

  const issues = unknownSubKeys(value, ['library', 'messages', 'defaultLocale'], 'i18n');
  const { library, messages, defaultLocale } = value;

  if (typeof library !== 'string' || !(I18N_LIBRARIES as string[]).includes(library)) {
    issues.push(configError(`"i18n.library" must be one of ${formatList(I18N_LIBRARIES)}.`));
  }

  if (!isMessagesPath(messages)) {
    issues.push(configError('"i18n.messages" must be the path of the message files from the project root, with {locale} as the file name, e.g. "messages/{locale}.json".'));
  }

  if (typeof defaultLocale !== 'string' || !LOCALE.test(defaultLocale)) {
    issues.push(configError('"i18n.defaultLocale" must be a language code, e.g. "en" or "pt-BR".'));
  }

  return issues;
}
