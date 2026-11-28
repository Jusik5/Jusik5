/* Создано tools/build-uk.js — не править вручную. */
/* Автообновление: раз в день проверяет на GitHub, не вышла ли новая версия, и предлагает установить. */
(function () {
  const { ico, esc } = UI;
  const API = 'https://api.github.com/repos/Jusik5/Jusik5/releases/latest';
  const KEY = 'opora.update';
  const isDesktopApp = () => /Electron/i.test(navigator.userAgent);
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } };

  /** Найти в выпуске файл для этого устройства. */
  function pick(rel) {
    const a = rel.assets || [], find = re => (a.find(x => re.test(x.name)) || {}).browser_download_url;
    if (UI.isAndroid()) return find(/\.apk$/i);
    if (/Windows/i.test(navigator.userAgent)) return isDesktopApp() ? find(/Setup-\d[\d.]*\.exe$/i) : find(/Setup-Lite/i);
    return null;
  }

  App.update = () => { const u = read(); return u.v && newer(u.v, window.APP_VERSION) ? u : null; };

  /** manual = пользователь нажал «Проверить»; иначе тихая проверка не чаще раза в 20 часов. */
  App.checkUpdate = async manual => {
    const st = read();
    if (!manual && st.at && Date.now() - st.at < 20 * 3600e3) return App.update();
    if (navigator.onLine === false) { if (manual) UI.toast('Немає інтернету — перевірити не вдалося', 'circle-alert'); return App.update(); }
    try {
      const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(r.status);
      const rel = await r.json(), v = String(rel.tag_name || '').replace(/^v/, '');
      write({ at: Date.now(), v, url: pick(rel) || rel.html_url, page: rel.html_url });
    } catch (e) { write(Object.assign(st, { at: Date.now() })); if (manual) { UI.toast('Не вдалося перевірити оновлення. Перевірте інтернет і спробуйте пізніше.', 'circle-alert'); return App.update(); } }
    const u = App.update();
    if (manual) UI.toast(u ? 'Є нова версія: ' + u.v : 'У вас остання версія', u ? 'download' : 'circle-check');
    return u;
  };

  /** Полоса «Доступна новая версия» — показывается на главной. */
  App.updateBanner = () => {
    const u = App.update(); if (!u) return '';
    const text = isDesktopApp() ? 'Вона завантажиться сама і встановиться, коли ви закриєте програму.' : UI.isAndroid() ? 'Натисніть «Оновити», потім відкрийте завантажений файл. Ваші записи збережуться.' : 'Натисніть «Оновити» і запустіть завантажений файл. Ваші записи збережуться.';
    return `<div class="card update-bar"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="badge-ico green">${ico('download')}</span>
      <div style="flex:1;min-width:0"><b>Доступна нова версія ${esc(u.v)}</b><div class="small muted">${text}</div></div></div>
      ${isDesktopApp() ? '' : `<div class="row" style="margin-top:.6rem"><button class="btn" data-update="${esc(u.url)}">${ico('download')}Оновити</button><button class="btn ghost sm" data-update="${esc(u.page)}">Що нового</button></div>`}</div>`;
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-update]'); if (b) UI.openUrl(b.dataset.update); });

  // тихая проверка через несколько секунд после запуска; если нашлось — обновить главную
  setTimeout(async () => { const before = !!App.update(); const u = await App.checkUpdate(false); if (u && !before && (location.hash.slice(1) || 'home') === 'home') App.refresh(); }, 4000);
})();
