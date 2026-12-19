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
    var sub = document.querySelector('.splash-sub'); if (sub) sub.textContent = 'помічник на всі випадки життя · Трір';
    document.title = 'Опора — помічник пенсіонера в Трірі';
  }
  var shared = ['icons', 'audio-index', 'img-index', 'translit', 'pdf', 'pictures'];
  var local = ['data-phrases', 'data-directory', 'data-guides', 'data-termin', 'data-docs', 'data-kur', 'data-docs-more', 'data-city', 'data-p24', 'data-region', 'data-housing', 'data-save', 'data-schein', 'data-auto', 'data-news', 'data-extra', 'data-pharm', 'data-rx', 'data-clubs', 'data-tr', 'data-opts', 'data-letters', 'data-homemeds',
    'store', 'ui', 'view-home', 'view-money', 'view-directory', 'view-sos', 'view-info', 'view-docs', 'view-remind', 'view-pics', 'view-pharm', 'view-scan', 'view-brief', 'view-talk', 'view-search', 'view-housing', 'view-sync', 'app', 'view-update'];
  var base = window.LANG === 'uk' ? 'js/uk/' : 'js/', html = '';
  for (var i = 0; i < shared.length; i++) html += '<script src="js/' + shared[i] + '.js"><\/script>';
  for (var j = 0; j < local.length; j++) html += '<script src="' + base + local[j] + '.js"><\/script>';
  document.write(html);
})();
