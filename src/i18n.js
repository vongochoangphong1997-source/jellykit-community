// Vietnamese / English interface language.
// English strings are the keys: an untranslated string falls back to English.
// WebMCP tool definitions and the AI agent prompt stay in English on purpose,
// so agents can search tools by their English names in either language.
import { useSyncExternalStore } from 'react';
import { viUi } from './locales/vi-ui.js';
import { viFields } from './locales/vi-fields.js';
import { viTools, viCategories } from './locales/vi-tools.js';

export const languages = { vi: 'Tiếng Việt', en: 'English' };
const storageKey = 'jellykit-community-language';
const listeners = new Set();
const dictionary = { ...viFields, ...viUi };

function initialLanguage() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved in languages) return saved;
  } catch { /* Storage is optional. */ }
  return navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

let current = initialLanguage();
document.documentElement.lang = current;

export const getLanguage = () => current;
export function setLanguage(next) {
  if (!(next in languages) || next === current) return;
  current = next;
  document.documentElement.lang = next;
  try { localStorage.setItem(storageKey, next); } catch { /* Storage is optional. */ }
  listeners.forEach(listener => listener());
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage);

const fill = (text, vars) => vars ? text.replace(/\{(\w+)\}/g, (match, key) => key in vars ? String(vars[key]) : match) : text;

// t('Browse all {count} →', { count: 12 })
export function t(text, vars) {
  if (typeof text !== 'string') return text;
  return fill(current === 'vi' ? dictionary[text] ?? text : text, vars);
}

export const toolName = tool => (current === 'vi' && viTools[tool?.slug]?.[0]) || tool?.name;
export const toolDescription = tool => (current === 'vi' && viTools[tool?.slug]?.[1]) || tool?.description;
export const categoryName = (id, english) => (current === 'vi' && viCategories[id]?.[0]) || english;
export const categoryDescription = (id, english) => (current === 'vi' && viCategories[id]?.[1]) || english;

// Lowercase and drop Vietnamese diacritics, so "gop pdf" finds "Gộp PDF".
export const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

// Search text for a tool in both languages, whichever is shown.
export function searchText(tool, englishCategory) {
  const vi = viTools[tool.slug] ?? [];
  const category = viCategories[tool.category]?.[0] ?? '';
  return fold([tool.name, tool.description, tool.slug, englishCategory, vi[0], vi[1], category].join(' '));
}
