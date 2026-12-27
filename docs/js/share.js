// The share sheet: Telegram's own chat picker, a story, the link, and the picture where the phone lets an app hand over a file.
import { tg } from './tg.js';
import { t } from './i18n.js';
import { S, lookOf } from './store.js';
import { sheet, on, toast, IC, esc, $ } from './ui.js';
import { FLAME } from './data.js';
import { drawCard, jpeg } from './card.js';
import { sfx } from './audio.js';
// o: { text, param, card: { title, sub, big, facts, env } }
export function share(o) {
  const url = tg.link(o.param), file = 'flipwreck.jpg', files = (() => { try { return !!navigator.canShare?.({ files: [new File(['x'], file, { type: 'image/jpeg' })] }); } catch { return false; } })(), pic = files || !tg.inside; // a picture is shown only where it can really be sent or kept
  const h = sheet(`<div class="shr">${pic ? '<div class="pict"><i></i></div>' : ''}<div><p class="bub">${esc(o.text)}<b>${esc(url.replace(/^https:\/\//, ''))}</b></p><button class="btn hot wide1" data-a="send">${IC.share}${t('sendTg')}</button><div class="btns">${tg.canStory() ? `<button class="btn" data-a="story">${IC.story}${t('story')}</button>` : ''}<button class="btn" data-a="copy">${IC.link}${t('copyLink')}</button>${pic ? `<button class="btn" data-a="save" disabled>${IC.save}${t('picture')}</button>` : ''}</div></div></div>`, { title: t('share'), cls: pic ? 'wide' : 'small' });
  let art = null; if (pic) drawCard({ car: S.car, look: lookOf(S.car), wheel: S.wheel, gun: S.weapon, flame: FLAME[S.flame], ...o.card }).then(cv => { if (!h.el.isConnected) return; art = cv; $('.pict', h.el).replaceChildren(cv); $('[data-a=save]', h.el).disabled = false; }).catch(() => $('.pict', h.el)?.remove());
  on(h.el, {
    send: () => tg.share(url, o.text), story: () => tg.story(`${o.text} ${url}`, new URL('assets/story.jpg', location.href).href, url),
    copy: () => tg.copy(`${o.text} ${url}`).then(y => { toast(t(y ? 'copied' : 'copyNo'), y ? 'good' : ''); if (y) sfx('buy'); }),
    save: async () => { try { const b = await jpeg(art); if (files) await navigator.share({ files: [new File([b], file, { type: 'image/jpeg' })] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (e) { if (e.name !== 'AbortError') toast(t('picNo')); } },
  });
}
