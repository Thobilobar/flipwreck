/* Runs first and uses old syntax on purpose: it explains start problems on old phones, repairs a broken copy of the game once, and lets a new version that is already on the phone take over before anything starts. */
(function () {
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem('fw_' + k); if (v === null) localStorage.removeItem('fw_' + k); else localStorage.setItem('fw_' + k, v); } catch (e) { } return null; }
  var l = navigator.language || 'en', m = /language_code(?:%25)?(?:22|%22)(?:%25)?(?:3A|%3A)(?:%25)?(?:22|%22)([a-z]{2,3})/.exec(location.hash) || /language_code%2522%253A%2522([a-z]{2,3})|language_code%22%3A%22([a-z]{2,3})/.exec(location.hash); if (m) l = m[1] || m[2] || l; l = mem('lang') || l; l = l.toLowerCase().split('-')[0]; if (l === 'in') l = 'id'; if (l === 'fil') l = 'tl';
  /* slow, a file is missing, phone too old, button, could not start, updating */
  var T = {
    en: ['Still loading. Your connection may be slow.', 'A game file could not be loaded. Check your connection and try again.', 'This phone\'s browser is too old for the game. Please update Telegram and Android System WebView.', 'Reload', 'The game could not start. Your progress is safe. Reload, or close Telegram fully and open it again.', 'Updating to the newest version…'],
    ru: ['Всё ещё загружается. Возможно, медленная связь.', 'Не удалось загрузить файл игры. Проверьте связь и попробуйте снова.', 'Браузер телефона слишком старый. Обновите Telegram и Android System WebView.', 'Обновить', 'Игра не запустилась. Ваш прогресс сохранён. Обновите страницу или полностью закройте Telegram и откройте снова.', 'Обновляем до новой версии…'],
    pt: ['Ainda carregando. Sua conexão pode estar lenta.', 'Um arquivo do jogo não carregou. Verifique a conexão e tente de novo.', 'O navegador deste celular é antigo demais. Atualize o Telegram e o Android System WebView.', 'Recarregar', 'O jogo não conseguiu iniciar. Seu progresso está salvo. Recarregue ou feche o Telegram por completo e abra de novo.', 'Atualizando para a versão mais nova…'],
    es: ['Sigue cargando. Tu conexión puede ser lenta.', 'No se pudo cargar un archivo del juego. Revisa tu conexión e inténtalo de nuevo.', 'El navegador de este teléfono es muy antiguo. Actualiza Telegram y Android System WebView.', 'Recargar', 'El juego no pudo iniciarse. Tu progreso está a salvo. Recarga, o cierra Telegram del todo y ábrelo de nuevo.', 'Actualizando a la versión más nueva…'],
    id: ['Masih memuat. Koneksi mungkin lambat.', 'Satu file game gagal dimuat. Periksa koneksi lalu coba lagi.', 'Browser ponsel ini terlalu lama. Perbarui Telegram dan Android System WebView.', 'Muat ulang', 'Game tidak bisa dimulai. Progresmu aman. Muat ulang, atau tutup Telegram sepenuhnya lalu buka lagi.', 'Memperbarui ke versi terbaru…'],
    hi: ['अभी लोड हो रहा है। कनेक्शन धीमा हो सकता है।', 'गेम की एक फ़ाइल लोड नहीं हुई। कनेक्शन देखें और फिर कोशिश करें।', 'इस फ़ोन का ब्राउज़र बहुत पुराना है। Telegram और Android System WebView अपडेट करें।', 'फिर लोड करें', 'गेम शुरू नहीं हो सका। आपकी प्रगति सुरक्षित है। फिर लोड करें, या Telegram को पूरी तरह बंद करके दोबारा खोलें।', 'नए संस्करण में अपडेट हो रहा है…'],
    tr: ['Hâlâ yükleniyor. Bağlantın yavaş olabilir.', 'Bir oyun dosyası yüklenemedi. Bağlantını kontrol edip tekrar dene.', 'Bu telefonun tarayıcısı oyun için çok eski. Telegram\'ı ve Android System WebView\'ı güncelle.', 'Yeniden yükle', 'Oyun başlatılamadı. İlerlemen güvende. Yeniden yükle ya da Telegram\'ı tamamen kapatıp tekrar aç.', 'En yeni sürüme güncelleniyor…'],
    uk: ['Ще завантажується. Можливо, повільний зв\'язок.', 'Не вдалося завантажити файл гри. Перевірте зв\'язок і спробуйте ще раз.', 'Браузер телефона застарий для гри. Оновіть Telegram і Android System WebView.', 'Перезавантажити', 'Гра не запустилася. Ваш прогрес збережено. Перезавантажте або повністю закрийте Telegram і відкрийте знову.', 'Оновлюємо до нової версії…'],
    tl: ['Naglo-load pa. Baka mabagal ang koneksyon mo.', 'May file ng laro na hindi na-load. Tingnan ang koneksyon at subukan ulit.', 'Masyadong luma ang browser ng teleponong ito. I-update ang Telegram at Android System WebView.', 'I-reload', 'Hindi nakapagsimula ang laro. Ligtas ang progreso mo. Mag-reload, o isara nang buo ang Telegram at buksan muli.', 'Ina-update sa pinakabagong bersyon…']
  }; T = T[l] || T.en;
  var here = new URL('./', location.href).href, sw = navigator.serviceWorker;
  function reload() { var go = function () { location.reload(); }; try { sw.getRegistrations().then(function (a) { return Promise.all(a.filter(function (x) { return x.scope === here; }).map(function (x) { return x.unregister(); })); }).then(go, go); } catch (e) { go(); } }
  function say(i, b) { var p = document.getElementById('msg'); if (!p || window.__up) return; p.textContent = T[i]; if (b && !document.getElementById('rl')) { var q = document.createElement('button'); q.id = 'rl'; q.textContent = T[3]; q.onclick = reload; p.parentNode.appendChild(q); } }
  /* Once in ten minutes, and only with a connection: throw the program files away and fetch them again. Progress is kept somewhere else and is not touched. */
  function repair(i) {
    if (window.__up) return; if (navigator.onLine === false || !self.caches || Date.now() - (+mem('repaired') || 0) < 6e5) return say(i, true); mem('repaired', Date.now());
    fetch('sw.js', { cache: 'no-store' }).then(function (x) { if (!x.ok) throw 0; return caches.delete('fw-files'); }).then(reload, function () { say(i, true); });
  }
  if (!('noModule' in document.createElement('script')) || !Object.hasOwn || !window.Promise) return void setTimeout(function () { say(2); }, 0);
  window.__fail = function () { repair(4); };
  window.addEventListener('error', function (e) { var t = e.target; if (window.__up) return; if (t && t.tagName === 'SCRIPT') { if (t.type === 'module') repair(1); } else if (e.message && (!e.filename || e.filename.indexOf(location.origin) === 0)) repair(4); }, true);
  setTimeout(function () { say(0); }, 7000); setTimeout(function () { say(navigator.onLine === false ? 1 : 0, true); }, 25000);
  /* A new version that waits on the phone is used now, not at some later start. If that did not work twice, the game starts with what is here. */
  window.__ready = window.__hop || Promise.resolve(); /* __hop: moving to the main address, see tools/door.js */
  if (sw && sw.controller) window.__ready = window.__ready.then(function () { return sw.getRegistration(); }).then(function (r) {
    var w = r && r.waiting, n = +mem('swap') || 0; if (!w || r.scope !== here) return void mem('swap', null); if (n >= 2) return; mem('swap', n + 1); say(5);
    return new Promise(function (ok) { var late = setTimeout(ok, 9000); sw.addEventListener('controllerchange', function () { clearTimeout(late); location.reload(); }); w.postMessage('go'); });
  }).catch(function () { });
})();
