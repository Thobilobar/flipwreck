/* Two addresses, one game. Cloudflare is the main one, GitHub Pages the spare. Old syntax, inline and before the style sheet (a script waits for every style sheet above it), because it has to work when nothing else arrives.
   On the spare: when the main address really delivers, the player goes there with the saved game. On the main one: some providers (Russia since 2025) cut Cloudflare off after 16 KB; then the player goes to the spare. */
(function () {
  var A = '{{HOME}}', B = '{{SPARE}}', h = location.href, on = h.indexOf(A) === 0 ? 1 : h.indexOf(B) === 0 ? 2 : 0, WEEK = 6048e5, hash = location.hash;
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem('fw_' + k); if (v === null) localStorage.removeItem('fw_' + k); else localStorage.setItem('fw_' + k, v); } catch (e) { } return null; }
  function fresh(k, ms) { var d = Date.now() - (+mem(k) || 0); return d >= 0 && d < ms; }
  function field(s, f) { try { var o = JSON.parse(s); return f ? +o.at || 0 : +o.stats.races || 0; } catch (e) { return -1; } }
  function own() { try { var d = /[#&]tgWebAppData=([^&]*)/.exec(hash), u = d && /(?:^|&)user=([^&]*)/.exec(decodeURIComponent(d[1])), i = u && /"id":[\s+]*(\d{1,20})/.exec(decodeURIComponent(u[1])); return 'fw1' + (i ? '_' + i[1] : ''); } catch (e) { return 'fw1'; } }
  /* arriving: a saved game from the other address is taken only when it is further along than the one here */
  var q = /[#&]fwsave=([^&]*)/.exec(hash), stay = /[#&]fwstay=1/.test(hash);
  if (on && (q || stay)) {
    try { if (q) { q = JSON.parse(decodeURIComponent(q[1])); if (/^fw1(_\d{1,20})?$/.test(q[0]) && field(q[1]) > field(localStorage.getItem(q[0]) || '{"stats":{"races":0}}')) localStorage.setItem(q[0], q[1]); } } catch (e) { }
    if (stay) mem('stay', Date.now()); hash = ('#' + hash.slice(1).split('&').filter(function (x) { return !/^fw(save|stay)=/.test(x); }).join('&')).replace(/^#$/, ''); history.replaceState(null, '', location.pathname + location.search + hash);
  }
  function go(to, keep) { var k = own(), s = null, p = hash.length > 1 ? [hash.slice(1)] : []; try { s = localStorage.getItem(k); } catch (e) { } if (s && field(s) > 0 && field(s, 1) > (+mem('moved') || 0)) p.push('fwsave=' + encodeURIComponent(JSON.stringify([k, s]))); if (keep) p.push('fwstay=1'); mem('moved', Date.now()); location.replace(to + location.search + (p.length ? '#' + p.join('&') : '')); }
  /* reads a whole file of 50 KB; false when nothing comes for `quiet` ms */
  function whole(u, quiet) { return new Promise(function (ok) { var t, end = function (v) { clearTimeout(t); ok(v); }, tick = function () { clearTimeout(t); t = setTimeout(function () { end(false); }, quiet); }; tick(); fetch(u + 'assets/icon-192.png?p=' + Date.now(), { cache: 'no-store', credentials: 'omit' }).then(function (r) { if (!r.ok) return end(false); var d = r.body.getReader(), n = 0; (function next() { d.read().then(function (x) { if (x.done) return end(n > 4e4); n += x.value.length; tick(); next(); }, function () { end(false); }); })(); }, function () { end(false); }); }); }
  if (!on || !window.Promise || !window.fetch || !window.ReadableStream || navigator.onLine === false) return;
  if (on === 2 && !fresh('stay', WEEK) && !fresh('shut', 864e5)) window.__hop = whole(A, 4000).then(function (y) { if (!y) { mem('shut', Date.now()); return; } var was = mem('moved'); go(A); return new Promise(function (ok) { setTimeout(function () { mem('moved', was); ok(); }, 7000); }); /* still here: the game starts here */ });
  if (on === 1) { if (fresh('out', WEEK)) return go(B, 1); setTimeout(function () { if (window.__js || navigator.onLine === false) return; whole(A, 7000).then(function (y) { if (y || window.__js) return; whole(B, 8000).then(function (z) { if (!z || window.__js) return; mem('out', Date.now()); go(B, 1); }); }); }, 9000); }
})();
