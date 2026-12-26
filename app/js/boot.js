/* Загрузчик: выбирает язык (русский или украинский) и подключает нужные файлы.
   Украинские тексты лежат в js/uk/: данные переведены вручную, экраны создаются скриптом tools/build-uk.js. */
(function () {
  var saved = '';
  try { saved = localStorage.getItem('opora.lang') || ''; } catch (e) { }
  window.LANG = saved === 'uk' ? 'uk' : 'ru';
  window.LANG_CHOSEN = saved === 'uk' || saved === 'ru';
  window.setLang = function (l) { try { localStorage.setItem('opora.lang', l); } catch (e) { } if (l !== window.LANG) location.reload(); };
  document.documentElement.lang = window.LANG;
  if (window.LANG === 'uk') {
    var sub = document.querySelector('.splash-sub'); if (sub) sub.textContent = 'помічник на всі випадки життя';
    document.title = 'Опора — помічник пенсіонера';
  }
  /* Город: выбирается при первом запуске. У тех, кто пользовался приложением до выбора города, — Трир. */
  var place = '';
  try {
    place = localStorage.getItem('opora.place') || '';
    if (!place && localStorage.getItem('opora.v1') && !localStorage.getItem('opora.placeAsk')) { place = 'trier'; localStorage.setItem('opora.place', place); }
    if (!place) localStorage.setItem('opora.placeAsk', '1');
  } catch (e) { }
  if (!/^[a-z]+$/.test(place)) place = '';
  window.PLACE_ID = place || 'trier';
  window.PLACE_CHOSEN = !!place;
  window.setPlace = function (id, town) {
    var c = ((window.PLACES || {}).cities || []).filter(function (x) { return x.id === id; })[0];
    try { localStorage.setItem('opora.place', id); localStorage.setItem('opora.town', town || ''); localStorage.setItem('opora.placePack', c && c.pack ? '1' : ''); } catch (e) { }
    location.reload();
  };
  var shared = ['icons', 'art', 'holidays', 'audio-index', 'img-index', 'translit', 'pdf', 'pictures', 'places/index', 'places/cars', 'chat-config', 'trip-config', 'trip-price', 'trip-art', 'stations'];
  /* данные города грузим, только если они есть (отмечается при выборе города) */
  var hasPack = ''; try { hasPack = localStorage.getItem('opora.placePack'); } catch (e) { }
  if (window.PLACE_ID !== 'trier') { shared.push('places/lands'); if (hasPack) shared.push('places/' + window.PLACE_ID); }
  var local = ['data-phrases', 'data-directory', 'data-guides', 'data-termin', 'data-docs', 'data-kur', 'data-docs-more', 'data-city', 'data-p24', 'data-region', 'data-housing', 'data-save', 'data-schein', 'data-auto', 'data-news', 'data-extra', 'data-pharm', 'data-rx', 'data-clubs', 'data-tr', 'data-opts', 'data-letters', 'data-homemeds', 'data-travel', 'data-cards', 'data-after', 'place',
    'store', 'ui', 'view-home', 'view-money', 'view-directory', 'view-sos', 'view-info', 'view-docs', 'view-remind', 'view-pics', 'view-pharm', 'view-scan', 'view-brief', 'view-talk', 'view-search', 'view-housing', 'view-sync', 'view-car', 'view-trip', 'view-chat', 'view-after', 'app', 'view-update'];
  var base = window.LANG === 'uk' ? 'js/uk/' : 'js/', html = '';
  for (var i = 0; i < shared.length; i++) html += '<script src="js/' + shared[i] + '.js"><\/script>';
  /* place.js — общий для обоих языков */
  for (var j = 0; j < local.length; j++) html += '<script src="' + (local[j] === 'place' ? 'js/' : base) + local[j] + '.js"><\/script>';
  document.write(html);
})();
