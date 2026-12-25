import { CONFIG } from './config.js';
import { tg } from './tg.js';
import * as store from './store.js';
import { S, save, bump, bossAt, newEvents, dailyReward, taskReward, load, pull, wipe } from './store.js';
import { CARS, UPGRADES, WEAPONS, WHEELS, ITEMS, TRACKS, MODES, BOSSES, CREWS, PLACE_PAY, TIER_PAY, carById, weaponById, wheelById, trackById, upgradeCost } from './data.js';
import { t, setLang, lang, LANGS, num, clock, pickLang } from './i18n.js';
import { $, esc, IC, stage, layout, toStage, dragScroll, toast, sheet, topSheet, closeSheets, on, ask } from './ui.js';
import { sfx, unlock, setAudio, engine, hush, setMusic } from './audio.js';
import { asset, loadImg, envFiles, commonFiles, carFiles, createView } from './render.js';
import { buildTrack } from './track.js';
import { createRace, carStats, rewards, DT } from './sim.js';
import { ads } from './ads.js';
import { clamp } from './rng.js';

const scr = () => $('#screen'); let cur = '', leave = null, items = {}, race = null, challenge = null, viewCar = '';
const buzz = k => S.set.buzz && tg.buzz(k);
const B = n => `<span class="bolt">${IC.bolt}${num(n)}</span>`, K = n => `<span class="core">${IC.core}${num(n)}</span>`;
const trackName = id => id.split('_').map(w => w === '13' ? '13' : w[0].toUpperCase() + w.slice(1)).join(' ').replace('Widows', "Widow's");
const carName = id => id[0].toUpperCase() + id.slice(1);
const pay = (kind, n) => { if (S[kind] < n) { sfx('no'); buzz('error'); toast(t('notEnough'), 'bad'); return false; } S[kind] -= n; sfx('buy'); buzz('success'); save(); return true; };
const skulls = n => `<span class="skulls">${IC.skull.repeat(n)}</span>`;
function show(name, html, cls = '') { if (leave) { leave(); leave = null; } cur = name; const e = scr(); e.className = 'scr-' + name + ' ' + cls; e.innerHTML = html; const n = e.cloneNode(true); e.replaceWith(n); for (const x of n.querySelectorAll('.hs')) dragScroll(x, 'x'); for (const x of n.querySelectorAll('.vs')) dragScroll(x, 'y'); n.addEventListener('contextmenu', x => x.preventDefault()); tg.back(name !== 'garage'); return n; }
const carArt = (id, wheel, gun) => { const c = carById(id), px = v => (v / 190 * 100).toFixed(2) + '%', py = v => (v / 90 * 100).toFixed(2) + '%'; const gx = id === 'jackal' ? -12 : -26, gy = (c.h === 11 ? -27 : id === 'comet' ? -24 : -30) - 8; return `<div class="car"><img class="mount" src="${asset('gun-' + gun)}" alt="" style="left:${px(92 + gx - 26)};top:${py(62 + gy - 14)};width:${px(55)}"><img class="bd" src="${asset('car-' + id)}" alt="">${c.axles.map(a => `<img class="wh" src="${asset('wheel-' + wheel)}" alt="" style="width:${px(c.r * 2.4)};left:${px(92 + a - c.r * 1.2)};top:${py(62 + c.h + 1 - c.r * 1.2)}">`).join('')}</div>`; };
const wallet = () => `<div class="wallet"><button class="add c" data-a="shop">${t('add')}</button>${K(S.cores)}${B(S.bolts)}<button class="add b" data-a="shop">${t('add')}</button></div>`;
const dot = () => (!S.crate || S.tasks.some(q => q.have >= q.n && !q.got)) ? '<i class="dot"></i>' : '';

// ---------- garage ----------
function garage(slide = 0) {
  setMusic('menu'); if (!viewCar) viewCar = S.car; const c = carById(viewCar), own = !!S.cars[c.id], up = own ? S.cars[c.id] : {}, i = CARS.indexOf(c);
  const tile = (k, w, kind) => { const has = S[kind].includes(w.id), eq = S[kind === 'weapons' ? 'weapon' : 'wheel'] === w.id; return `<button class="tile ${eq ? 'eq' : ''} ${has ? 'has' : ''}" data-a="${k}" data-v="${w.id}"><img src="${asset((k === 'gun' ? 'gun-' : 'wheel-') + w.id)}" alt=""><b>${t((k === 'gun' ? 'w.' : 'o.') + w.id)}</b>${has ? `<em>${eq ? IC.check : ''}</em>` : `<span class="price">${B(w.price)}</span>`}</button>`; };
  const lane = k => { const m = UPGRADES[k].max, l = up[k] || 0; return `<button class="lane l-${k}" data-a="up" data-v="${k}" ${own ? '' : 'disabled'}>${IC[k]}<span><i class="lt">${t(k)}</i><i class="pips">${Array.from({ length: m }, (_, q) => `<u class="${q < l ? 'on' : ''}"></u>`).join('')}</i><b>${!own ? '–' : l >= m ? t('max') : B(upgradeCost(c, k, l))}</b></span></button>`; };
  const e = show('garage', `<div class="bg"></div><div class="pad">
    <div class="strip hs"><h4>${t('weapons')}</h4>${WEAPONS.map(w => tile('gun', w, 'weapons')).join('')}<h4 class="wt">${t('wheels')}</h4>${WHEELS.map(w => tile('wheel', w, 'wheels')).join('')}</div>
    <div class="row2">${wallet()}<div class="plate">${carName(c.id)}</div></div>
    <div class="show"><button class="arrow" data-a="car" data-v="-1" aria-label="<">${IC.l}</button><div class="bay ${slide ? (slide > 0 ? 'inR' : 'inL') : ''} ${own ? '' : 'lock'}">${carArt(c.id, S.wheel, S.weapon)}${own ? '' : `<button class="btn hot buycar" data-a="buy">${IC.lock} ${B(c.price)}</button>`}</div><button class="arrow" data-a="car" data-v="1" aria-label=">">${IC.r}</button></div>
    <div class="foot"><button class="corner cl" data-a="menu">${IC.menu}<span>${t('menu')}</span>${dot()}</button><div class="lanes">${['gun', 'engine', 'nitro', 'armor'].map(lane).join('')}</div><button class="corner cr hot" data-a="go" ${own ? '' : 'disabled'}><span>${t('go')}</span>${IC.r}</button></div></div>`);
  const w = e.querySelector('.tile.eq'); const st = e.querySelector('.strip'); if (garage.sl) st.scrollLeft = garage.sl; leave = () => { garage.sl = st.scrollLeft; };
  on(e, {
    shop, menu, go: () => { if (S.cars[viewCar]) { S.car = viewCar; save(); events(); } },
    car: v => { const n = CARS[(i + +v + CARS.length) % CARS.length]; viewCar = n.id; if (S.cars[n.id]) { S.car = n.id; save(); } garage(+v); },
    buy: async () => { if (S.bolts < c.price) return pay('bolts', c.price); if (await ask(t('buyQ'), t('buyItem', { what: carName(c.id), price: B(c.price) }), t('yes'), t('no'), asset('pip')) && pay('bolts', c.price)) { S.cars[c.id] = { gun: 0, engine: 0, nitro: 0, armor: 0 }; S.car = c.id; save(); toast(t('bought', { what: carName(c.id) }), 'good'); garage(); } },
    up: k => { const l = up[k] || 0; if (l >= UPGRADES[k].max) return; if (pay('bolts', upgradeCost(c, k, l))) { S.cars[c.id][k] = l + 1; save(); garage(); const q = $('.l-' + k); q && q.classList.add('pop'); } },
    gun: id => own2('weapons', 'weapon', weaponById(id), 'w'), wheel: id => own2('wheels', 'wheel', wheelById(id), 'o'),
  });
  const own2 = async (list, one, w, p) => { if (!S[list].includes(w.id)) { if (!(await ask(t(p + '.' + w.id), `${t(p + 'd.' + w.id)}<br>${B(w.price)}`, t('buy'), t('no'), asset('pip')))) return; if (!pay('bolts', w.price)) return; S[list].push(w.id); toast(t('bought', { what: t(p + '.' + w.id) }), 'good'); } S[one] = w.id; save(); garage(); };
}
// ---------- event select ----------
function events(sel = 0) {
  const b = bossAt(S.boss), list = S.events.slice(); if (challenge) list.unshift({ ...challenge, ch: true }); sel = Math.min(sel, list.length - 1);
  const ready = S.wins <= 0, q = list[sel], tr = trackById(q.track), rec = S.records[q.track];
  const e = show('events', `<div class="bg"></div><div class="pad">
    <div class="strip hs">${list.map((v, i) => { const T = trackById(v.track); return `<button class="ev ${i === sel ? 'eq' : ''} ${MODES[v.mode].special || v.ch ? 'sp' : ''}" data-a="sel" data-v="${i}"><b>${v.ch ? t('challenge') : v.mode === 'race' ? trackName(v.track) : t('m.' + v.mode)}</b><i class="th th-${T.env}" style="background-image:url(${asset(T.env + '-far')}),url(${asset(T.env + '-sky')})"></i>${skulls(v.tier)}</button>`; }).join('')}</div>
    <div class="row2">${wallet()}</div>
    <div class="mid"><div class="bay">${carArt(S.car, S.wheel, S.weapon)}</div>
      <div class="info"><h3>${trackName(q.track)}</h3><p>${q.ch ? t('beat', { t: clock(q.beat) }) : t('md.' + q.mode)}</p><p class="sm">${t('p1')} ${B(Math.round(PLACE_PAY[0] * TIER_PAY[q.tier] * MODES[q.mode].pay / 10) * 10)}</p><p class="sm">${rec ? `${t('record')} ${clock(rec)}` : t('noRecord')}</p><button class="btn hot big" data-a="race">${t('play')} ${IC.r}</button></div>
      <button class="boss ${ready ? 'ready' : ''}" data-a="boss"><img src="${asset('boss-' + b.id)}" alt=""><b>${t('b.' + b.id)}</b><span>${ready ? t('bossReady') : t('winsLeft', { n: S.wins })}</span></button></div>
    <div class="foot"><button class="corner cl" data-a="garage">${IC.l}<span>${t('garage')}</span></button><div class="lanes items">${Object.keys(ITEMS).map(k => `<button class="lane it ${items[k] ? 'eq' : ''}" data-a="item" data-v="${k}">${IC[k]}<span><i class="lt">${t(k)}</i><i class="ds">${t(k + 'D')}</i><b>${items[k] ? t('equipped') : K(ITEMS[k].price)}</b></span></button>`).join('')}</div></div></div>`);
  on(e, { shop, garage: () => { refund(); garage(); }, sel: v => events(+v), item: k => { if (items[k]) { items[k] = false; S.cores += ITEMS[k].price; S.hold -= ITEMS[k].price; save(); } else if (pay('cores', ITEMS[k].price)) { items[k] = true; S.hold += ITEMS[k].price; save(); } events(sel); }, race: () => startRace(q), boss: () => bossTalk(ready) });
  loadImg(`${tr.env}-sky`); loadImg(`${tr.env}-rock`); if (ready && !S.seen.boss) { S.seen.boss = 1; save(); bossTalk(true); }
}
function refund() { if (S.hold) { S.cores += S.hold; S.hold = 0; save(); } items = {}; }
function bossTalk(ready, after) {
  const b = bossAt(S.boss), crew = CREWS.find(c => c.id === b.crew);
  const h = sheet(`<div class="talk" style="--cc:${b.color}"><div class="trio">${crew.bosses.map(id => { const n = BOSSES.find(x => x.id === id).n, m = b.n; return `<div class="${id === b.id ? 'on' : n < m ? 'gone' : 'later'}"><img src="${asset('boss-' + id)}" alt=""></div>`; }).join('')}</div><div class="say"><h5>${t('cr.' + crew.id)}</h5><h3>${t('b.' + b.id)}</h3><p>${t('bt.' + b.id)}</p><p class="sm">${ready ? t('bossRule', { name: t('b.' + b.id) }) : t('winsLeft', { n: S.wins })} · ${K(b.cores)}</p>${ready ? `<button class="btn hot" data-fight>${t('fight')}</button>` : `<button class="btn" data-close>${t('ok')}</button>`}</div></div>`, { cls: 'bossv', noscroll: true });
  h.el.addEventListener('click', e => { if (e.target.closest('[data-fight]')) { h.close(); if (after || cur !== 'events') items = {}; const tr = TRACKS.filter(q => b.envs.includes(q.env)), T = tr[(b.n * 5 + S.boss) % tr.length]; startRace({ track: T.id, mode: 'race', tier: Math.min(3, 1 + Math.floor(b.n / 4)), seed: S.boss * 97 + S.stats.races, boss: b }); } });
}
// ---------- race ----------
const cvs = () => $('#cv'); let view = null;
async function startRace(ev) {
  const T = trackById(ev.track); const tip = 1 + Math.floor(Math.random() * 7);
  show('loading', `<div class="ld"><img class="spin" src="${asset('wheel-' + S.wheel)}" alt=""><h2>${t('loading')}</h2><div class="bar"><i></i></div><p>${t('tip' + (S.stats.races < 1 ? 2 : tip))}</p></div>`); setMusic('race'); const me = {}; race = me;
  const track = buildTrack(T); const R = createRace({ track, mode: ev.mode, tier: ev.tier, seed: ev.seed || 1, assist: S.set.assist, boss: ev.boss, progress: S.boss, prestige: Math.floor(S.boss / BOSSES.length), player: { car: S.car, up: S.cars[S.car], wheel: S.wheel, weapon: S.weapon, items, name: tg.name || t('you') } });
  if (ev.boss) { const b = R.cars.find(c => c.boss); b.name = t('b.' + ev.boss.id); }
  const files = [...envFiles(T.env), ...commonFiles(), ...carFiles(R), 'wheel-' + S.wheel]; let n = 0, bad = 0; const slow = setTimeout(() => toast(t('slowLoad')), 9000);
  await Promise.race([Promise.all(files.map(f => loadImg(f).then(ok => { n++; if (!ok) bad++; const b = $('.ld .bar i'); if (b) b.style.width = n / files.length * 100 + '%'; }))), new Promise(r => setTimeout(r, 25000))]); clearTimeout(slow);
  if (race !== me) return; if (bad) toast(t('missingArt'), 'bad'); runRace(ev, R, T);
}
// Extras stay on hold until the race ends, so a crash or a killed app refunds them.
function runRace(ev, R, T) {
  const e = show('race', `<div class="hud"><button class="hb pause" data-h="pause" aria-label="${t('paused')}">${IC.pause}</button>
    <div class="rb tl" data-k="ccw">${IC.ccw}<b>${t('turn')}</b></div><div class="rb bl" data-k="cw">${IC.cw}<b>${t('turn')}</b></div><div class="rb tr" data-k="brake">${IC.brake}<b>${t('brake')}</b></div><div class="rb br" data-k="shoot">${IC.gun}<b>${t('shoot')}</b></div>
    <div class="dash"><div class="line">${R.cars.map(c => `<i class="${c.me ? 'me' : c.boss ? 'bs' : ''}"></i>`).join('')}<b class="rank">8</b></div><div class="nums"><span>${t('ammo')} <b class="am">30</b></span><span class="ms"></span><span>${t('life')} <b class="lf">100%</b></span></div></div><div class="hint"></div></div>`);
  cvs().style.display = 'block'; if (!view) { view = createView(cvs()); stage.size.push((w, h) => view.size(w, h)); } view.size(stage.w, stage.h); view.reset(T.env, S.wheel); tg.guard(true);
  const me = race; me.R = R; const pl = R.player, dots = [...e.querySelectorAll('.line i')], rank = e.querySelector('.rank'), am = e.querySelector('.am'), lf = e.querySelector('.lf'), ms = e.querySelector('.ms'), hint = e.querySelector('.hint'), rbs = [...e.querySelectorAll('.rb')]; const keys = {}, ptr = new Map(); let paused = false, last = 0, acc = 0, intro = 0, count = 3, endT = 0, raf = 0, hintT = 0, fc = 0, crates = 0; const txt = { startTxt: t('start'), finishTxt: t('finish'), adapt: true };
  // touch: every finger is matched to the nearest round button, so sliding between them works
  let geo = null; const hitKey = (x, y) => { if (!geo) geo = rbs.map(b => ({ k: b.dataset.k, x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2, r: b.offsetWidth / 2 })); let q = null, bd = 1.55; for (const g of geo) { const d = Math.hypot(x - g.x, y - g.y) / g.r; if (d < bd) { bd = d; q = g.k; } } return q; };
  const sync = () => { const d = { ...keys }; for (const k of ptr.values()) if (k) d[k] = true; for (const b of rbs) b.classList.toggle('dn', !!d[b.dataset.k]); pl.inTurn = (d.cw ? 1 : 0) - (d.ccw ? 1 : 0); pl.inBrake = !!d.brake; me.fire = !!d.shoot; };
  const hud = e.querySelector('.hud'); const pd = x => { if (x.target.closest('[data-h]')) return; x.preventDefault(); unlock(); const k = hitKey(...toStage(x.clientX, x.clientY)); ptr.set(x.pointerId, k); if (k) buzz('light'); sync(); }, pm = x => { if (ptr.has(x.pointerId)) { ptr.set(x.pointerId, hitKey(...toStage(x.clientX, x.clientY))); sync(); } }, pu = x => { if (ptr.delete(x.pointerId)) sync(); };
  hud.addEventListener('pointerdown', pd); hud.addEventListener('pointermove', pm); hud.addEventListener('pointerup', pu); hud.addEventListener('pointercancel', pu); hud.addEventListener('pointerleave', pu); hud.addEventListener('touchstart', x => { if (!x.target.closest('[data-h]')) x.preventDefault(); }, { passive: false });
  const KM = { ArrowLeft: 'ccw', a: 'ccw', A: 'ccw', ArrowRight: 'cw', d: 'cw', D: 'cw', ArrowDown: 'brake', s: 'brake', S: 'brake', ' ': 'shoot', ArrowUp: 'shoot' }; const kd = x => { const k = KM[x.key]; if (k) { keys[k] = true; sync(); x.preventDefault(); } if (x.key === 'Escape' || x.key === 'p') pause(); }, ku = x => { const k = KM[x.key]; if (k) { delete keys[k]; sync(); } }; addEventListener('keydown', kd); addEventListener('keyup', ku);
  const rs = () => { geo = null; }; stage.size.push(rs);
  const pause = () => { if (paused || endT || !raf) return; paused = true; ptr.clear(); for (const k in keys) delete keys[k]; sync(); engine(false); const h = sheet(`<p>${t('quitNote')}</p><div class="btns"><button class="btn hot" data-r>${t('resume')}</button><button class="btn" data-q>${t('quit')}</button></div>`, { title: t('paused'), cls: 'small', onClose: () => { paused = false; last = 0; } }); h.el.addEventListener('click', x => { if (x.target.closest('[data-r]')) h.close(); if (x.target.closest('[data-q]')) { h.close(); stop(); refund(); events(); } }); };
  me.pause = pause; e.addEventListener('click', x => { if (x.target.closest('[data-h=pause]')) { sfx('tap'); pause(); } });
  const say = (k, s = 3) => { hint.textContent = t(k); hint.classList.add('on'); hintT = s; };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; engine(false); removeEventListener('keydown', kd); removeEventListener('keyup', ku); const i = stage.size.indexOf(rs); if (i >= 0) stage.size.splice(i, 1); tg.guard(false); cvs().style.display = 'none'; if (race === me) race = null; }; leave = stop;
  const near = c => c && Math.abs(c.x - pl.x) < 1300; const pick = (p, n) => t(p + (1 + Math.floor(Math.random() * n)));
  const handle = q => { switch (q.type) {
    case 'flip': if (q.car.me) { view.call(t('flip' + Math.min(4, q.v)), '#ffd95a', .9 + q.v * .12); sfx('flip'); sfx('nitro'); buzz('medium'); if (!S.seen.flip) { S.seen.flip = 1; } } break;
    case 'land': if (q.car.me) { sfx('land'); if (q.v > 420) view.shake(.45); } if (near(q.car)) view.dust(q.car.x, q.car.y + 30, 4, T.env); break;
    case 'roof': if (near(q.car)) { view.spark(q.car.x, q.car.y - 20, 10); if (q.car.me) { sfx('roof'); view.shake(.7); buzz('heavy'); } } break;
    case 'boom': if (near(q.car)) { view.boom(q.car.x, q.car.y); sfx('boom'); } if (q.car.me) { view.call(pick('dead', 3), '#ff6b5c'); buzz('heavy'); } break;
    case 'kill': view.call(pick('kill', 3), '#5ef2c2'); buzz('success'); break;
    case 'blast': view.boom(q.x, q.y, .6); if (Math.abs(q.x - pl.x) < 1300) sfx('boom'); break;
    case 'spark': if (near(q.car)) { view.spark(q.car.x, q.car.y); if (q.car.me) { sfx('hurt'); view.shake(.4); buzz('light'); } } break;
    case 'shield': if (near(q.car)) sfx('shield'); break; case 'fire': if (near(q.car)) sfx(q.v); break; case 'empty': sfx('empty'); view.call(t('noAmmo'), '#ff6b5c', .7); break;
    case 'crate': sfx('crate'); buzz('tick'); view.spark(q.x, q.y, 12, { cash: '#a6e34a', ammo: '#ffb63d', repair: '#5fd0ff', missile: '#ff5a5a' }[q.k]); crates++; break;
    case 'planks': if (Math.abs(q.x - pl.x) < 1300) { view.planks(q.x, q.y); sfx('roof'); } break; case 'arc': view.arc(q.x, q.y, q.x2, q.y2); break;
    case 'finish': { const p = R.standings().findIndex(c => c.me) + 1; view.call(t('p' + p), '#ffd95a', 1.35); sfx(p < 4 ? 'win' : 'lose'); buzz(p < 4 ? 'success' : 'warning'); endT = .001; hud.classList.add('off'); engine(false); break; } } };
  view.cam.x = R.cars[0].x; view.cam.y = R.cars[0].y - 40; for (let i = 0; i < 80; i++) R.step(); R.events.length = 0;
  const frame = now => {
    raf = requestAnimationFrame(frame); if (!last) { last = now; return; } let dt = Math.min(.05, (now - last) / 1000); last = now; if (paused) { view.draw(R, 0, 1, txt); return; } fc++;
    if (R.phase === 'grid') { intro += dt; if (intro > 2.6) { const c = 3 - Math.floor((intro - 2.6) / .75); if (c !== count || intro - dt <= 2.6) { count = c; if (c > 0) { view.call(String(c), '#ffd95a', 1.6); sfx('count'); buzz('light'); } } if (intro > 2.6 + 2.25) { R.start(); view.call(t('goNow'), '#5ef2c2', 1.6); sfx('go'); buzz('heavy'); } } }
    if (me.fire) R.fire(); acc += dt * (endT && endT < .8 ? .45 : 1); let n = 0; while (acc >= DT && n++ < 8) { R.step(); acc -= DT; for (const q of R.events) handle(q); R.events.length = 0; } if (n >= 8) acc = 0; const al = clamp(acc / DT, 0, 1), px = pl.px + (pl.x - pl.px) * al, py = pl.py + (pl.y - pl.py) * al, v = Math.hypot(pl.vx, pl.vy);
    const asp = stage.w / stage.h, wide = clamp(2.05 / asp, .85, 1.3); if (R.phase === 'grid') { const u = clamp((intro - .4) / 2, 0, 1), k = u * u * (3 - 2 * u); const x = R.cars[0].x + (px - R.cars[0].x) * k; view.cam.x = x + 40; view.cam.y = R.t.gy(x) - 70; view.cam.vh = (300 + 60 * clamp((intro - 2.4) / 1.5, 0, 1)) * wide; }
    else if (!endT) { const vh = clamp(470 + v * .16 + clamp(R.t.gy(px) - py - 120, 0, 300) * .35, 500, 830) * wide; const k = 1 - Math.exp(-dt * 7), vw = vh * asp; view.cam.x = px + vw * .2 * clamp(R.time / 1.2, 0, 1); const ty = py + clamp(pl.vy * .16, -80, 150) - 10; view.cam.y += (ty - view.cam.y) * k; view.cam.vh += (vh - view.cam.vh) * (1 - Math.exp(-dt * 1.8)); }
    else { endT += dt; const k = 1 - Math.exp(-dt * 3); view.cam.x += (R.t.len + 60 - view.cam.x) * k; view.cam.y += (R.t.gy(R.t.len) - 150 - view.cam.y) * k; view.cam.vh += (560 * wide - view.cam.vh) * k; if (endT > 3.4) { const r = finishRace(ev, R, crates); stop(); leave = null; results(ev, R, r); return; } }
    view.draw(R, dt, al, txt); if (fc % 3 === 0 && !endT) { engine(pl.alive && R.phase !== 'done', clamp(v / 1100, .08, 1.15), pl.boost > 0); }
    if (fc % 4 === 0) { R.cars.forEach((c, i) => { dots[i].style.left = clamp(c.x / R.t.len, 0, 1) * 100 + '%'; }); rank.style.left = clamp(pl.x / R.t.len, 0, 1) * 100 + '%'; rank.textContent = pl.rank; am.textContent = pl.ammo; am.classList.toggle('low', pl.ammo < 6); const L = Math.max(0, Math.ceil(pl.life)); lf.textContent = L + '%'; lf.className = 'lf ' + (L < 35 ? 'low' : L < 70 ? 'warn' : ''); ms.innerHTML = R.missiles ? IC.missiles + R.missiles : pl.shield ? IC.shield + pl.shield : '';
      if (hintT > 0) { hintT -= dt * 4; if (hintT <= 0) hint.classList.remove('on'); } else if (R.phase === 'race' && S.stats.races < 3) { if (!S.seen.turn && pl.air > .25) { S.seen.turn = 1; say('hTurn', 4); } else if (S.seen.turn && !S.seen.shoot && R.target && R.lock > .9 && R.time > 6) { S.seen.shoot = 1; say('hShoot', 3); } } }
  }; raf = requestAnimationFrame(frame);
}
function finishRace(ev, R, crates) {
  const r = rewards(R, ev, PLACE_PAY, TIER_PAY), ms = Math.round(r.time * 1000), old = S.records[ev.track]; r.ms = ms; r.old = old; r.boss = null; S.hold = 0; items = {};
  if (!old || ms < old) { S.records[ev.track] = ms; r.rec = true; r.total += 200; }
  const st = R.standings(); if (ev.boss) { if (st.findIndex(q => q.me) < st.findIndex(q => q.boss)) { r.boss = ev.boss; S.cores += ev.boss.cores; S.boss++; S.wins = bossAt(S.boss).wins; delete S.seen.boss; } } else if (r.place === 1 && S.wins > 0) S.wins--;
  if (ev.ch) { r.chWin = ms < ev.beat; if (r.chWin) challenge = null; }
  S.bolts += r.total; S.stats.earned += r.total; S.stats.races++; S.stats.flips += r.flips; S.stats.kills += r.kills; if (r.place === 1) { S.stats.wins++; bump('wins', 1); } bump('races', 1); bump('flips', r.flips); bump('kills', r.kills); bump('crates', crates); newEvents(); save(); return r;
}
function goalCard() { const w = [...WEAPONS.filter(x => !S.weapons.includes(x.id)).map(x => ({ p: x.price, img: 'gun-' + x.id, n: t('w.' + x.id) })), ...CARS.filter(x => !S.cars[x.id]).map(x => ({ p: x.price, img: 'car-' + x.id, n: carName(x.id) })), ...WHEELS.filter(x => !S.wheels.includes(x.id)).map(x => ({ p: x.price, img: 'wheel-' + x.id, n: t('o.' + x.id) }))].sort((a, b) => a.p - b.p)[0]; if (!w) return ''; return `<div class="goal"><h5>${t('next')}</h5><img src="${asset(w.img)}" alt=""><b>${w.n}</b><div class="bar"><i style="width:${Math.min(100, S.bolts / w.p * 100)}%"></i></div>${B(w.p)}</div>`; }
function results(ev, R, r) {
  setMusic('menu'); const T = trackById(ev.track), st = R.standings(); const line = (v, s) => `<li><b>${typeof v === 'string' ? v : num(v)}</b><span>${s}</span></li>`; let doubled = false; const can = ads.ready() && r.total > 0;
  const e = show('results', `<div class="sky" style="background-image:url(${asset(T.env + '-near')}),url(${asset(T.env + '-far')}),url(${asset(T.env + '-sky')})"></div><div class="pad"><h2 class="tn">${ev.boss ? t('b.' + ev.boss.id) + ' · ' : ''}${trackName(ev.track)}</h2><div class="cols">
    <div class="panel board"><div class="hd"><span>${t('pos')}</span><span>${t('driver')}</span><span>${t('time')}</span></div>${st.map((q, i) => `<div class="rw ${q.me ? 'me' : ''}"><b>${i + 1}</b><span>${q.boss ? IC.crown : ''}${esc(q.name)}</span><em>${clock(q.time * 1000)}</em></div>`).join('')}</div>
    <div class="right"><div class="panel rew"><h3>${t('rewards')}</h3><ul>${line(r.pay, t('place', { p: t('p' + r.place) }))}${line(r.killPay, t('destroyed', { n: r.kills }))}${line(r.flipPay, t('flips', { n: r.flips }))}${line(r.cash, t('collected'))}${r.rec ? line(200, t('newRecord')) : ''}${r.boss ? line(K(r.boss.cores), t('bossBonus')) : ''}</ul><div class="tot"><span class="tv">${B(r.total)}</span><span>${t('total')}</span></div>${r.boss ? `<div class="stamp">${t('bossDown')}</div>` : ''}</div>
      <div class="low"><div class="panel tm"><h5>${t('yourTime')}</h5><b>${clock(r.ms)}</b><h5>${t('trackRecord')}</h5><b>${clock(S.records[ev.track])}</b></div><div class="panel">${goalCard()}</div></div></div></div>
    <div class="foot"><button class="btn" data-a="share">${IC.share}${t('share')}</button>${can ? `<button class="btn gold" data-a="dbl">${IC.ad}${t('double')}</button>` : ''}<span class="gap"></span>${ev.boss ? '' : `<button class="btn" data-a="again">${t('again')}</button>`}<button class="corner cr hot" data-a="go"><span>${t('garage')}</span>${IC.r}</button></div></div>`);
  if (ev.ch) toast(r.chWin ? t('beatFriend') : t('lostFriend', { t: clock(ev.beat) }), r.chWin ? 'good' : '');
  const out = async f => { if (e.dataset.b) return; e.dataset.b = 1; await ads.pause(); f(); };
  on(e, { share: () => tg.share(CONFIG.bot ? `https://t.me/${CONFIG.bot}?startapp=c_${ev.track}_${Math.floor(r.ms / 10).toString(36)}` : location.href.split(/[?#]/)[0], t('shareText', { track: trackName(ev.track), t: clock(r.ms) })), dbl: async (v, b) => { if (doubled) return; b.disabled = true; const q = await ads.reward('double'); if (q === 'reward' || q === 'grace') { doubled = true; S.bolts += r.total; S.stats.earned += r.total; save(); $('.tv', e).innerHTML = B(r.total * 2); b.innerHTML = IC.check + t('doubled'); sfx('buy'); if (q === 'grace') toast(t('adGrace'), 'good'); } else { b.disabled = false; toast(t(q === 'skipped' ? 'adSkip' : 'adNone')); } }, again: () => out(() => startRace({ ...ev, seed: (ev.seed + 1) >>> 0 })), go: () => out(() => { viewCar = S.car; garage(); if (r.boss) setTimeout(() => cur === 'garage' && bossTalk(false, true), 500); else if (S.wins <= 0 && !ev.boss) setTimeout(() => cur === 'garage' && bossTalk(true, true), 500); }) });
}
// ---------- sheets ----------
const redraw = () => { if (cur === 'garage') garage(); else if (cur === 'events') events(); };
const FREE = { cores: { n: 3, v: 10 }, bolts: { n: 3, v: 1500 } };
function shop() {
  const vid = ads.ready(), card = k => { const used = S.free[k] || 0, f = FREE[k], max = vid ? 5 : f.n, left = Math.max(0, max - used); return `<div class="offer ${k}">${IC[k === 'cores' ? 'core' : 'bolt']}<h3>+${num(f.v)}</h3><p>${t(k === 'cores' ? 'freeCores' : 'freeBolts')}</p><button class="btn ${left ? 'hot' : ''}" data-a="get" data-v="${k}" ${left ? '' : 'disabled'}>${left ? (vid ? IC.ad + t('watch') : t('claim')) : t('tomorrow')}</button><small>${t('left', { n: left })}</small></div>`; };
  const h = sheet(`<div class="offers">${card('cores')}${card('bolts')}</div><p class="note">${t('shopNote')}</p>`, { title: t('shop'), onClose: redraw });
  on(h.el, { get: async (k, b) => { b.disabled = true; let q = 'reward'; if (vid) q = await ads.reward('shop_' + k); if (q === 'reward' || q === 'grace') { S.free[k] = (S.free[k] || 0) + 1; S[k] += FREE[k].v; save(); sfx('buy'); buzz('success'); if (q === 'grace') toast(t('adGrace'), 'good'); h.close(); shop(); } else { b.disabled = false; toast(t(q === 'skipped' ? 'adSkip' : 'adNone')); } } });
}
function menu() {
  const d = dailyReward(S.streak), rw = r => [r.bolts ? B(r.bolts) : '', r.cores ? K(r.cores) : ''].join(' '), b = bossAt(S.boss);
  const h = sheet(`<div class="mgrid"><section class="panel dly"><h3>${t('daily')} · ${t('day', { n: S.streak })}</h3><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(i => { const n = (S.streak - 1) % 7 + 1; return `<i class="${i < n || (i === n && S.crate) ? 'ok' : i === n ? 'on' : ''}">${i}</i>`; }).join('')}</div>${S.crate ? `<p class="sm">${t('opened')}</p>` : `<button class="btn hot" data-a="crate">${t('open')} ${rw(d)}</button>`}</section>
    <section class="panel jobs"><h3>${t('jobs')}</h3>${S.tasks.map((q, i) => `<div class="job"><span>${t('t.' + q.k, { n: q.n })}</span><div class="bar"><i style="width:${q.have / q.n * 100}%"></i></div>${q.got ? `<em>${IC.check}</em>` : q.have >= q.n ? `<button class="btn hot" data-a="job" data-v="${i}">${t('collect')}</button>` : `<em>${rw(taskReward(q))}</em>`}</div>`).join('')}</section>
    <section class="panel lad"><h3>${t('ladder')}${S.boss >= 15 ? ' · ' + t('lap', { n: 1 + Math.floor(S.boss / 15) }) : ''}</h3><div class="faces">${BOSSES.map(q => `<img class="${q.n < b.n ? 'gone' : q.n === b.n ? 'on' : 'later'}" src="${asset('boss-' + q.id)}" alt="${t('b.' + q.id)}">`).join('')}</div></section>
    <section class="links"><button class="btn" data-a="settings">${t('settings')}</button><button class="btn" data-a="how">${t('how')}</button><button class="btn hid" data-a="home">${t('home')}</button></section><p class="note">${t('stats', { r: num(S.stats.races), w: num(S.stats.wins), f: num(S.stats.flips), k: num(S.stats.kills) })}</p></div>`, { title: 'FLIPWRECK', cls: 'wide', onClose: redraw });
  if (S.stats.wins > 0) tg.canHome().then(y => { if (y) $('.hid', h.el)?.classList.remove('hid'); });
  on(h.el, { crate: () => { if (S.crate) return; S.crate = true; S.bolts += d.bolts; S.cores += d.cores; save(); sfx('win'); buzz('success'); toast('+ ' + [d.bolts && num(d.bolts) + ' ' + t('freeBolts'), d.cores && d.cores + ' ' + t('freeCores')].filter(Boolean).join(', '), 'good'); h.close(); menu(); }, job: i => { const q = S.tasks[+i]; if (q.got || q.have < q.n) return; q.got = true; const r = taskReward(q); S.bolts += r.bolts; S.cores += r.cores; save(); sfx('buy'); buzz('success'); h.close(); menu(); }, settings: () => { h.close(); settings(); }, how: () => ask(t('how'), t('howText'), t('ok'), '', asset('pip')), home: () => tg.addHome() });
}
function settings() {
  const h = sheet(`<div class="sets">${['sfx', 'music', 'buzz', 'assist'].map(k => `<button class="sw ${S.set[k] ? 'on' : ''}" data-a="tog" data-v="${k}" role="switch" aria-checked="${S.set[k]}"><span>${t(k)}</span><i></i></button>`).join('')}</div><h4>${t('language')}</h4><div class="langs">${Object.entries(LANGS).map(([k, n]) => `<button class="btn ${lang() === k ? 'gold' : ''}" data-a="lang" data-v="${k}">${n}</button>`).join('')}</div><div class="links"><button class="btn" data-a="priv">${t('privacy')}</button><button class="btn bad" data-a="wipe">${t('wipe')}</button></div><p class="note">Flipwreck ${CONFIG.version}</p>`, { title: t('settings'), onClose: redraw });
  on(h.el, { tog: (k, b) => { S.set[k] = !S.set[k]; save(); b.classList.toggle('on', S.set[k]); b.setAttribute('aria-checked', S.set[k]); setAudio(S.set.sfx, S.set.music); }, lang: async k => { S.set.lang = await setLang(k); save(); h.close(); settings(); }, priv: () => tg.open(new URL('privacy.html', location.href).href), wipe: async () => { if (await ask(t('wipe'), t('wipeQ'), t('yes'), t('no'))) { wipe(); viewCar = 'mudlark'; closeSheets(); garage(); toast(t('wiped')); } } });
}
// ---------- start ----------
function back() { const s = topSheet(); if (s) { if (!s.fixed) s.close(); return; } if (cur === 'race') return race && race.pause && race.pause(); if (cur === 'events') { refund(); return garage(); } if (cur === 'results') { viewCar = S.car; return garage(); } if (cur === 'loading') { race = null; refund(); return garage(); } }
function parseStart(s) { if (!s) return; const m = /^c_([a-z0-9_]{3,24})_([0-9a-z]{2,5})$/.exec(s), T = m && trackById(m[1]), v = m ? parseInt(m[2], 36) * 10 : 0; if (T && v >= 20000 && v < 600000) challenge = { track: T.id, mode: 'race', tier: T.tier, seed: 7, beat: v, ch: true }; else if (!/^(home|menu)$/.test(s)) setTimeout(() => toast(t('badLink')), 1200); }
async function boot() {
  stage.el = $('#stage'); layout(); addEventListener('resize', layout); tg.on('insets', layout); const held = (() => { try { return JSON.parse(localStorage.getItem('fw1' + (tg.id ? '_' + tg.id : '')) || '{}').hold > 0; } catch { return false; } })();
  load(tg.id, tg, () => toast(t('full'), 'bad')); await setLang(S.set.lang || pickLang(tg.lang || navigator.language)); setAudio(S.set.sfx, S.set.music); viewCar = S.car; parseStart(tg.start);
  tg.on('back', back); tg.on('active', on => { if (on) pull().then(y => { if (y && cur === 'garage') { viewCar = S.car; garage(); toast(t('restored'), 'good'); } }); else if (race && race.pause) race.pause(); }); ads.onMute(m => { hush(m); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (race && race.pause) race.pause(); hush(true); } else { hush(false); tg.refresh(); } }); addEventListener('popstate', () => { history.pushState(1, ''); back(); }); history.pushState(1, ''); addEventListener('offline', () => toast(t('offline'))); addEventListener('online', () => toast(t('online')));
  if (document.fonts) await Promise.race([document.fonts.load('20px Russo'), new Promise(r => setTimeout(r, 1200))]).catch(() => { });
  await Promise.race([Promise.all(['garage', 'car-' + S.car, 'wheel-' + S.wheel].map(loadImg)), new Promise(r => setTimeout(r, 6000))]);
  document.body.classList.add('up'); if (challenge) events(); else garage(); if (held) toast(t('refunded')); if (stage.rot && !S.seen.rotate) { S.seen.rotate = 1; save(); const d = document.createElement('div'); d.className = 'rot'; d.innerHTML = `<i></i><b>${t('rotate')}</b>`; document.body.append(d); setTimeout(() => d.remove(), 2600); }
  tg.connect(); window.__up = true; if ('serviceWorker' in navigator && location.protocol === 'https:' || location.search.includes('sw=1')) navigator.serviceWorker.register('sw.js').then(r => { const ready = w => { if (navigator.serviceWorker.controller) { me.update = w; offerUpdate(); } }; if (r.waiting) ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); }); let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (me.update && !once) { once = true; location.reload(); } }); }).catch(() => { });
}
const me = { update: null }; function offerUpdate() { if (cur === 'race' || cur === 'loading') return setTimeout(offerUpdate, 5000); ask(t('update'), `Flipwreck`, t('updateBtn'), t('no')).then(y => { if (y) { if (S.hold) refund(); me.update.postMessage('go'); } }); }
let crashed = false; const crash = e => { if (crashed) return; console.error(e); crashed = true; try { sheet(`<p>${t('crash')}</p><p class="note">v${CONFIG.version} · ${tg.platform || 'web'} · ${lang()} · ${innerWidth}x${innerHeight} · ${esc(String(e && e.message || e).slice(0, 120))}</p><button class="btn hot" data-rl>${t('reload')}</button>`, { fixed: true, cls: 'small' }).el.addEventListener('click', x => { if (x.target.closest('[data-rl]')) location.reload(); }); } catch { } }; addEventListener('error', e => { if (e.error && (!e.filename || e.filename.startsWith(location.origin))) crash(e.error); }); addEventListener('unhandledrejection', e => { const s = String(e.reason && e.reason.stack || ''); if (s.includes(location.origin)) crash(e.reason); });
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__fw = { get S() { return S; }, store, garage, events, shop, menu, settings, bossTalk, startRace, results, get race() { return race; }, get cur() { return cur; }, get view() { return view; }, setLang, runRace, createRace, buildTrack, finishRace };
boot().catch(crash);
