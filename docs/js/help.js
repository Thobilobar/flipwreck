// When something is wrong: what a report needs, the backup code, and the window that lost its turn.
import { CONFIG } from './config.js';
import { tg } from './tg.js';
import { t, lang } from './i18n.js';
import * as store from './store.js';
import { pack, unpack } from './keep.js';
import { sheet, on, toast, esc, $, IC, ask, closeSheets } from './ui.js';
import { sfx } from './audio.js';
import { refused } from './networks.js';
let last = ''; export const remember = e => { last = String(e?.stack || e?.message || e || '').replaceAll(location.origin + location.pathname, '').split('\n').slice(0, 4).join(' / ').slice(0, 400); };
export const cloudState = c => c.state === 'off' ? t('bkOff') : c.state === 'ok' ? t('bkOk') : c.state === 'wait' ? t('bkWait') : t('bkErr');
// Nothing personal in here: version, phone, language, the last fault.
export const details = c => [`Flipwreck ${CONFIG.version}`, tg.about(), navigator.userAgent, `${lang()}, ${innerWidth}x${innerHeight}, ${navigator.onLine ? 'online' : 'offline'}, save ${store.trouble() ? 'blocked' : 'ok'}, copy ${c.state}`, refused.size && 'Blocked: ' + [...refused].slice(0, 6).join(', '), last && 'Last fault: ' + last].filter(Boolean).join('\n');
export function report(c) {
  const url = CONFIG.support && (/github\.com/.test(CONFIG.support) ? `${CONFIG.support}?title=${encodeURIComponent('Problem in ' + CONFIG.version)}&body=${encodeURIComponent('What happened:\n\n\nWhat I expected:\n\n\n' + details(c))}` : CONFIG.support);
  const h = sheet(`<p>${t('repText')}</p><pre class="tech">${esc(details(c))}</pre><div class="btns">${url ? `<button class="btn hot" data-a="open">${t('repWrite')}</button>` : ''}<button class="btn" data-a="copy">${IC.link}${t('repCopy')}</button></div><p class="note">${t('repTip')}</p>`, { title: t('report') });
  on(h.el, { open: () => { h.close(); tg.open(url); }, copy: () => tg.copy(details(c)).then(y => toast(t(y ? 'copied' : 'copyNo'), y ? 'good' : '')) });
}
// The backup code is the whole save as one piece of text, for another phone or another account.
export function backup(c, done) {
  const h = sheet(`<p class="bks">${IC.shield}<span>${t('bkText')}<br><b class="bk-${c.state}">${cloudState(c)}</b></span></p><div class="btns"><button class="btn hot" data-a="copy">${IC.link}${t('bkCopy')}</button></div><h4>${t('bkHave')}</h4><textarea id="bk" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="${t('bkHave')}" placeholder="z…"></textarea><div class="btns"><button class="btn gold" data-a="use">${t('bkUse')}</button></div>`, { title: t('backup') });
  on(h.el, {
    copy: async () => { const code = await pack(store.forCloud(store.S)), y = await tg.copy(code); if (y) { sfx('buy'); toast(t('copied'), 'good'); } else { const b = $('#bk', h.el); b.value = code; b.focus(); b.select(); toast(t('copyHand')); } },
    use: async () => { const o = await unpack($('#bk', h.el).value); if (!o || !o.v || !o.stats) { sfx('no'); return toast(t('bkBad'), 'bad'); } const s = store.sanitize(o); if (!await ask(t('backup'), t('bkSure', { r: s.stats.races, n: s.boss + 1 }), t('yes'), t('no'))) return; if (!store.restore(o)) return toast(t('bkBad'), 'bad'); sfx('win'); closeSheets(); done(); toast(t('bkDone'), 'good'); },
  });
}
