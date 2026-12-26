/* Создано tools/build-uk.js — не править вручную. */
// Живой переводчик: человек говорит на своём языке — телефон произносит по-немецки; собеседник говорит по-немецки — телефон
// произносит перевод. Речь распознаёт и озвучивает сам телефон, перевод идёт на устройстве. Разговор нигде не сохраняется.
(function () {
  const { ico, esc, toast } = UI;
  const MY_TAG = 'uk-UA', DE_TAG = 'de-DE', MY = MY_TAG.slice(0, 2), DE = 'de';
  const INTRO = 'Guten Tag! Ich spreche nur wenig Deutsch. Mein Handy übersetzt für mich. Bitte sprechen Sie langsam und in kurzen Sätzen. Vielen Dank!';
  const INTRO_HINT = 'Тут написано: «Добрий день! Я погано розмовляю німецькою, мій телефон перекладає. Говоріть, будь ласка, повільно й короткими фразами. Дякую!» Покажіть або дайте послухати співрозмовникові.';
  const br = () => window.AndroidBridge;
  const has = () => !!(br() && br().talkAvailable);
  const S = { model: '', why: '', listen: '', phase: '', partial: '', log: [], msg: '', msgBtn: false, typing: false, seq: 0, timer: 0, loadT: 0 };
  /* свои сплошные значки больших кнопок: микрофон, «стоп» и три точки, пока телефон думает */
  const MIC = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1a6 6 0 016 6v9a6 6 0 01-12 0V7a6 6 0 016-6zM5 14h3.5v2a7.5 7.5 0 0015 0v-2H27v2a11 11 0 01-9.2 10.8V31h-3.6v-4.2A11 11 0 015 16z"/></svg>', STOP = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="5"/></svg>', DOTS = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="5" cy="16" r="4"/><circle cx="16" cy="16" r="4"/><circle cx="27" cy="16" r="4"/></svg>';
  /* короткая фраза: облачко с одной строкой */
  const SHORT = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="M8 4h16a6 6 0 016 6v8a6 6 0 01-6 6h-8l-7 6v-6H8a6 6 0 01-6-6v-8a6 6 0 016-6zm1.5 8a2 2 0 000 4h8a2 2 0 000-4z"/></svg>';
  const onScreen = () => (decodeURIComponent(location.hash.slice(1)) || 'home').split('/')[0] === 'talk';
  const tagOf = dir => dir === 'my' ? MY_TAG : DE_TAG;

  const MSG = {
    nospeech: 'Не розчув. Натисніть кнопку ще раз і говоріть ближче до телефона.',
    network: 'Не вдалося розпізнати мовлення: немає зв’язку з інтернетом. Можна написати текстом.',
    perm: 'Без доступу до мікрофона перекладач не чує. Натисніть кнопку ще раз і у вікні телефона виберіть «Під час використання додатка» або «Дозволити».',
    permoff: 'Доступ до мікрофона заборонено. Натисніть «Відкрити налаштування», потім «Дозволи» → «Мікрофон» → «Дозволити під час використання».',
    svcperm: 'Голосовій службі телефона (застосунок Google) не дозволено мікрофон. Попросіть близьких увімкнути: Налаштування телефона → Застосунки → Google → Дозволи → Мікрофон. Поки що можна писати текстом.',
    nosvc: 'На цьому телефоні немає служби розпізнавання мовлення. Можна писати текстом — переклад і голос працюють.',
    lang: 'Телефон поки не вміє розпізнавати цю мову. Можна написати текстом.',
    busy: 'Телефон ще зайнятий попередньою фразою. Зачекайте кілька секунд і натисніть знову.',
    fail: 'Не вдалося розпізнати мовлення. Спробуйте ще раз.',
    slow: 'Телефон не почав слухати. Спробуйте ще раз.',
  };

  function stopTimer() { if (S.timer) { clearTimeout(S.timer); S.timer = 0; } }
  function reset() { stopTimer(); S.listen = ''; S.phase = ''; S.partial = ''; }
  function giveUp(msg) {
    const dir = S.listen, p = S.partial; if (!dir) return;
    try { br().talkCancel(); } catch (e) { }
    reset();
    if (p) translate(dir, p, true); else { S.msg = msg || MSG.nospeech; draw(); }
  }
  function watch(ms, msg) { stopTimer(); S.timer = setTimeout(() => { S.timer = 0; giveUp(msg); }, ms); }
  /** Показать конец разговора; если последний перевод или предупреждение длиннее экрана — их начало. */
  function toEnd() {
    const v = document.getElementById('view'); if (!v) return; let top = v.scrollHeight - v.clientHeight;
    const all = v.querySelectorAll('.talk-item'), l = S.msg ? document.getElementById('talk-msg') : all[all.length - 1];
    // место без учёта движения: новая реплика в этот миг ещё подъезжает
    if (l && !S.listen) top = Math.min(top, l.offsetTop - v.offsetTop - 6);
    const still = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.scrollTo({ top: Math.max(0, top), behavior: still ? 'instant' : 'smooth' });
  }

  /** heard — слова уже были на экране, пока человек говорил: реплика встаёт на то же место без движения. */
  function translate(dir, text, heard) {
    const item = { id: String(++S.seq), dir, src: text, out: '', fail: false, shown: !!heard };
    S.log.push(item); if (S.log.length > 40) S.log.shift();
    try { br().talkTranslate(item.id, text, dir === 'my' ? MY : DE, dir === 'my' ? DE : MY); } catch (e) { item.fail = true; }
    draw(true);
  }
  function say(item) { try { br().talkSay(item.out, tagOf(item.dir === 'my' ? 'de' : 'my')); } catch (e) { } }

  /* События от телефона */
  window.__talk = (type, d) => {
    d = d || {};
    if (type === 'status') { S.model = d.unsupported ? 'none' : d.ready ? 'ready' : (S.model === 'loading' ? 'loading' : 'need'); if (S.model !== 'loading') { clearTimeout(S.loadT); S.loadT = 0; } }
    else if (type === 'model') { clearTimeout(S.loadT); S.loadT = 0; S.model = d.ok ? 'ready' : 'fail'; S.why = d.why || ''; }
    else if (type === 'ask') { stopTimer(); return; }
    else if (type === 'ready') { if (!S.listen) return; if (S.phase === 'wait') S.phase = 'hear'; if (S.phase === 'hear') watch(60000); }
    else if (type === 'partial') {
      if (!S.listen) return;
      S.partial = d.text || '';
      live();
      if (S.phase !== 'wait') return;
      S.phase = 'hear'; watch(60000);
    }
    else if (type === 'end') { if (!S.listen) return; if (S.phase !== 'think') { S.phase = 'think'; watch(10000); } }
    else if (type === 'final') { const dir = S.listen, heard = !!S.partial; reset(); if (dir && d.text) { translate(dir, d.text, heard); return; } }
    else if (type === 'error') { reset(); if (d.code !== 'cancel') { S.msg = MSG[d.code] || MSG.fail; S.msgBtn = d.code === 'permoff'; } }
    else if (type === 'tr' || type === 'trfail') {
      const item = S.log.find(x => x.id === String(d.id)); if (!item) return;
      if (type === 'tr' && d.text) { item.out = d.text; if (onScreen() && !S.listen) say(item); }
      else { item.fail = true; try { br().talkStatus(MY, DE); } catch (e) { } }
      if (document.getElementById('talk-log') && onScreen()) { drawLog(); toEnd(); return; }
    }
    else if (type === 'novoice') { S.msgBtn = false; S.msg = String(d.lang || '').slice(0, 2) === 'de' ? 'Телефон не зміг вимовити німецькою (немає німецького голосу або інтернету). Натисніть «Крупно» і покажіть екран співрозмовнику.' : 'Телефон не зміг вимовити переклад уголос (немає голосу для вашої мови або немає інтернету). Переклад написано на екрані — прочитайте його.'; }
    else return;
    draw(type === 'tr' || type === 'trfail');
  };

  /* Меняем на экране только то, что изменилось: кнопки и реплики остаются на месте и переходят плавно */
  function put(n, html) { if (!n || n._h === html) return false; n.innerHTML = html; n._h = html; return true; }
  const side = dir => dir === 'my' ? 'mine' : 'theirs';

  function bubble(x) {
    const mine = x.dir === 'my';
    const body = x.fail ? `<p class="talk-out">${ico('triangle-alert')} Не вдалося перекласти.</p>`
      : x.out ? `<p class="talk-out" lang="${mine ? 'de' : MY}">${esc(x.out)}</p>` : `<p class="talk-out wait">${DOTS}Перекладаю…</p>`;
    const btns = x.out ? `<div class="talk-btns"><button class="talk-link" data-act="again" data-id="${x.id}">${ico('volume-2')}Повторити</button>${mine ? `<button class="talk-link" data-show="${esc(x.out)}">${ico('expand')}Крупно</button>` : ''}</div>` : '';
    return `<span class="talk-who">${mine ? 'Ви сказали' : 'Співрозмовник сказав'}</span><p class="talk-src" lang="${mine ? MY : 'de'}">${esc(x.src)}</p><div class="talk-say">${body}${btns}</div>`;
  }
  function drawLog() {
    const l = document.getElementById('talk-log'); if (!l) return;
    const old = new Map([...l.children].map(e => [e.dataset.id, e]));
    S.log.forEach(x => {
      let e = old.get(x.id); old.delete(x.id);
      if (!e) { e = document.createElement('div'); e.className = `talk-item ${side(x.dir)}${x.shown ? '' : ' in'}`; e.dataset.id = x.id; l.append(e); x.shown = true; }
      if (put(e, bubble(x)) && !x.told) { e.lastElementChild.classList.add('in'); x.told = !!(x.out || x.fail); }
    });
    old.forEach(e => e.remove());
  }
  /** Реплика, которую телефон слышит прямо сейчас. */
  function live() {
    const b = document.getElementById('talk-now'); if (!b) return;
    put(b, S.listen ? `<div class="talk-item talk-live ${side(S.listen)} in">${DOTS}<p id="talk-live" lang="${S.listen === 'my' ? MY : 'de'}"></p></div>` : '');
    const n = document.getElementById('talk-live'); if (n) { n.textContent = S.partial; n.parentNode.classList.toggle('has', !!S.partial); }
  }

  const micBtn = dir => `<button class="talk-mic t-${dir}" data-act="mic" data-dir="${dir}"><span class="talk-mic-ico">${MIC}${STOP}${DOTS}</span><b></b><span class="talk-sub"></span></button>`;
  function micSet(d, dir) {
    const on = S.listen === dir, my = dir === 'my', b = d.querySelector('.t-' + dir);
    // надписи короткие: кнопка всегда одного размера и не сдвигается
    const title = !on ? (my ? 'Говорю я' : 'Говорять мені') : S.phase === 'wait' ? 'Секунду…' : S.phase === 'think' ? 'Перекладаю…' : 'Слухаю…';
    const sub = !on ? (my ? 'телефон скаже німецькою' : 'Deutsch · bitte sprechen') : S.phase === 'wait' ? (my ? '' : 'Einen Moment…') : S.phase === 'think' ? (my ? '' : 'Moment bitte…') : my ? 'натисніть, коли договорите' : 'Bitte sprechen · натисніть у кінці';
    b.classList.toggle('on', on); b.dataset.phase = on ? S.phase : ''; b.disabled = !!S.listen && !on;
    put(b.children[1], `<i>${title}</i>`); put(b.children[2], `<i>${sub}</i>`);
  }

  const helpHtml = () => `<div class="talk-help"><div class="talk-top"><h2>Як користуватися</h2>${ART.pic('talk', 'h')}</div>
        <ol class="talk-how"><li><span class="talk-key t-my">${MIC}</span><p>Натисніть унизу <b>«Говорю я»</b> і скажіть фразу своєю мовою — телефон вимовить її німецькою.</p></li>
        <li><span class="talk-key t-de">${MIC}</span><p>Коли відповідає лікар або продавець — натисніть <b>«Говорять мені»</b> і піднесіть телефон до нього. Ви почуєте переклад.</p></li>
        <li><span class="talk-key">${SHORT}</span><p>Говоріть короткими простими фразами — так переклад точніший.</p></li></ol></div>`;
  function mainDraw(el) {
    const empty = !S.log.length, get = id => document.getElementById(id);
    if (!get('talk-log')) el.innerHTML = '<div id="talk-help"></div><p class="talk-foot" id="talk-foot"></p><div class="talk-log" id="talk-log"></div><div id="talk-now"></div><div id="talk-msg"></div>';
    put(get('talk-help'), empty && !S.listen ? helpHtml() : '');
    put(get('talk-foot'), `Переклад робить машина — можливі помилки. Діагноз, дози ліків і все, що треба підписати, обов’язково перевірте ще раз.${empty && !S.listen ? ' Мовлення розпізнає голосова служба телефона (зазвичай через інтернет). Розмова в застосунку не зберігається.' : ''}`);
    drawLog(); live();
    put(get('talk-msg'), S.msg ? `<div class="note red" role="alert">${ico('circle-alert')}<div><p>${esc(S.msg)}</p>${S.msgBtn ? `<button class="btn" data-act="perm">${ico('settings')}Відкрити налаштування</button>` : ''}</div></div>` : '');
  }

  /** Кнопки разговора живут вне прокручиваемой части экрана — между текстом и нижними вкладками. */
  const typeHtml = () => `<textarea id="talk-text" rows="2" aria-label="Напишіть фразу" placeholder="Наприклад: У мене болить спина"></textarea>
        <div class="talk-send"><button class="btn" data-act="send" data-dir="my">На німецьку</button><button class="btn accent" data-act="send" data-dir="de">З німецької</button></div>`;
  const toolsHtml = () => `<button class="talk-tool" data-act="type">${ico(S.typing ? 'x' : 'pencil')}${S.typing ? 'Закрити' : 'Написати'}</button>
        <button class="talk-tool" data-show="${esc(INTRO)}" data-hint="${esc(INTRO_HINT)}">${ico('message-circle')}Пояснити</button>
        ${S.log.length ? `<button class="talk-tool icon" data-act="clear" aria-label="Очистити">${ico('trash-2')}</button>` : ''}`;
  function dock(on) {
    let d = document.getElementById('talk-dock');
    if (!on) { if (d) d.remove(); return; }
    if (!d) { d = document.createElement('div'); d.id = 'talk-dock'; d.innerHTML = `<div class="talk-bar">${micBtn('my')}${micBtn('de')}</div><div class="talk-tools"></div>`; document.getElementById('view').after(d); }
    d.className = 'talk-dock' + (S.typing ? '' : ' idle');
    const t = d.querySelector('.talk-type');
    if (S.typing && !t) { const n = document.createElement('div'); n.className = 'talk-type'; n.innerHTML = typeHtml(); d.prepend(n); } else if (!S.typing && t) t.remove();
    micSet(d, 'my'); micSet(d, 'de'); put(d.querySelector('.talk-tools'), toolsHtml());
  }

  function setupHtml() {
    if (S.model === 'loading') return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Завантажую мови…</h2><p>Це один раз, зазвичай 1–3 хвилини. Не закривайте застосунок.</p><div class="talk-progress"><i></i></div></div></div>`;
    if (S.model === 'none') return `<div class="note red">${ico('circle-alert')}<p>На цьому телефоні переклад не працює: немає потрібних служб Google.</p></div>`;
    return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Один раз завантажити мови</h2>
      <p>Щоб перекладати, телефону потрібні мовні пакети — приблизно 60 МБ. Краще завантажувати через Wi-Fi. Потім переклад тексту працює і без інтернету, але щоб телефон розумів мовлення на слух, зазвичай потрібен інтернет.</p>
      ${S.model === 'fail' ? `<div class="note red">${ico('circle-alert')}<p>${S.why === 'space' ? 'На телефоні мало вільного місця. Звільніть місце і натисніть ще раз.' : 'Не вдалося завантажити. Перевірте інтернет і натисніть ще раз.'}</p></div>` : ''}
      <button class="btn block" data-act="load">${ico('download')}Завантажити мови</button></div></div>`;
  }

  function noPhoneHtml() {
    return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Перекладач працює на телефоні</h2>
      <p>Живий переклад голосом є в застосунку «Опора» для Android: телефон слухає, перекладає і говорить уголос.</p>
      <p>На комп’ютері користуйтеся розмовником — готові фрази з голосом.</p>
      <button class="btn block" data-go="german">Відкрити розмовник</button></div></div>`;
  }

  function draw(end) {
    if (!onScreen()) return;
    const el = document.querySelector('#view .wrap'); if (!el) return;
    if (has() && S.model === 'ready') mainDraw(el);
    else el.innerHTML = !has() ? noPhoneHtml() : S.model ? setupHtml() : `<p class="muted" style="text-align:center;padding:2rem 0">Перевіряю мови…</p>`;
    el.classList.add('stack', 'talk');
    dock(has() && S.model === 'ready');
    if (end || S.listen || S.msg) toEnd();
  }

  App.views.talk = {
    title: 'Перекладач',
    back: 'home',
    render(el) {
      S.msg = ''; S.msgBtn = false;
      el.classList.add('stack', 'talk');
      if (has() && S.model !== 'ready') { try { br().talkStatus(MY, DE); } catch (e) { S.model = 'none'; } }
      draw();
      if (S.log.length) requestAnimationFrame(() => { if (onScreen()) toEnd(); });
    },
    leave() { dock(false); if (!has()) return; reset(); try { br().talkCancel(); br().talkHush(); } catch (e) { } },
    actions: {
      load() {
        S.model = 'loading'; S.why = ''; draw();
        clearTimeout(S.loadT); S.loadT = setTimeout(() => { S.loadT = 0; if (S.model === 'loading') { S.model = 'fail'; draw(); } }, 240000);
        try { br().talkPrepare(MY, DE); } catch (e) { S.model = 'fail'; draw(); }
      },
      mic(b) {
        const dir = b.dataset.dir;
        if (S.listen === dir) { if (S.phase === 'wait') { giveUp(MSG.nospeech); return; } S.phase = 'think'; try { br().talkStop(); } catch (e) { } watch(8000); draw(); return; }
        if (S.listen) return;
        S.msg = ''; S.msgBtn = false; S.listen = dir; S.phase = 'wait'; S.partial = '';
        try { br().talkHush(); br().talkListen(tagOf(dir)); } catch (e) { reset(); S.msg = MSG.fail; }
        if (S.listen) watch(25000, MSG.slow);
        draw(true);
      },
      again(b) { if (S.listen) return; const x = S.log.find(i => i.id === b.dataset.id); if (x && x.out) say(x); },
      type() { S.typing = !S.typing; draw(); const t = document.getElementById('talk-text'); if (t) t.focus(); toEnd(); },
      send(b) { const t = document.getElementById('talk-text'), v = t ? t.value.trim() : ''; if (!v) { toast('Спочатку напишіть фразу', 'info'); return; } t.value = ''; S.msg = ''; translate(b.dataset.dir, v); },
      clear() { S.log = []; S.msg = ''; try { br().talkHush(); } catch (e) { } draw(); },
      perm() { try { br().appSettings(); } catch (e) { } },
    },
  };
})();
