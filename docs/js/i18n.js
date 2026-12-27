import en from './lang/en.js';
export const LANGS = { en: 'English', ru: 'Русский', pt: 'Português', es: 'Español', id: 'Indonesia', hi: 'हिन्दी', tr: 'Türkçe', uk: 'Українська', tl: 'Filipino' };
let cur = en, code = 'en'; const missing = new Set();
export const pickLang = c => { c = String(c || '').toLowerCase().split(/[-_]/)[0]; if (c === 'fil') c = 'tl'; if (c === 'in') c = 'id'; return Object.hasOwn(LANGS, c) ? c : 'en'; };
export async function setLang(c) { c = pickLang(c); try { cur = c === 'en' ? en : (await import(`./lang/${c}.js`)).default; code = c; } catch { cur = en; code = 'en'; } document.documentElement.lang = code === 'tl' ? 'fil' : code; try { localStorage.setItem('fw_lang', code); } catch { } return code; }
export const lang = () => code;
export function t(k, v) { let s = cur[k]; if (s === undefined) { if (!missing.has(k) && !/^(b|cr)\./.test(k)) { missing.add(k); console.warn('missing phrase', code, k); } s = en[k] ?? k; } return v ? s.replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '') : s; }
export const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const clock = ms => { const s = ms / 1000; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`; };
