// Живой переводчик: человек говорит на своём языке — телефон произносит по-немецки; собеседник говорит по-немецки — телефон
// произносит перевод. Речь распознаёт и озвучивает сам телефон, перевод идёт на устройстве. Разговор нигде не сохраняется.
(function () {
  const { ico, esc, toast } = UI;
  const MY_TAG = 'ru-RU', DE_TAG = 'de-DE', MY = MY_TAG.slice(0, 2), DE = 'de';
  const INTRO = 'Guten Tag! Ich spreche nur wenig Deutsch. Mein Handy übersetzt für mich. Bitte sprechen Sie langsam und in kurzen Sätzen. Vielen Dank!';
  const INTRO_HINT = 'Здесь написано: «Здравствуйте! Я плохо говорю по-немецки, мой телефон переводит. Говорите, пожалуйста, медленно и короткими фразами. Спасибо!» Покажите или дайте послушать собеседнику.';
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
    nospeech: 'Не расслышал. Нажмите кнопку ещё раз и говорите ближе к телефону.',
    network: 'Не получилось распознать речь: нет связи с интернетом. Можно написать текстом.',
    perm: 'Без доступа к микрофону переводчик не слышит. Нажмите кнопку ещё раз и в окне телефона выберите «Во время использования приложения» или «Разрешить».',
    permoff: 'Доступ к микрофону запрещён. Нажмите «Открыть настройки», затем «Разрешения» → «Микрофон» → «Разрешить во время использования».',
    svcperm: 'Голосовой службе телефона (приложение Google) не разрешён микрофон. Попросите близких включить: Настройки телефона → Приложения → Google → Разрешения → Микрофон. Пока можно писать текстом.',
    nosvc: 'На этом телефоне нет службы распознавания речи. Можно писать текстом — перевод и голос работают.',
    lang: 'Телефон пока не умеет распознавать этот язык. Можно написать текстом.',
    busy: 'Телефон ещё занят прошлой фразой. Подождите пару секунд и нажмите снова.',
    fail: 'Не получилось распознать речь. Попробуйте ещё раз.',
    slow: 'Телефон не начал слушать. Попробуйте ещё раз.',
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
    else if (type === 'novoice') { S.msgBtn = false; S.msg = String(d.lang || '').slice(0, 2) === 'de' ? 'Телефон не смог произнести по-немецки (нет немецкого голоса или нет интернета). Нажмите «Крупно» и покажите экран собеседнику.' : 'Телефон не смог произнести перевод вслух (нет голоса для вашего языка или нет интернета). Перевод написан на экране — прочитайте его.'; }
    else return;
    draw(type === 'tr' || type === 'trfail');
  };

  /* Меняем на экране только то, что изменилось: кнопки и реплики остаются на месте и переходят плавно */
  function put(n, html) { if (!n || n._h === html) return false; n.innerHTML = html; n._h = html; return true; }
  const side = dir => dir === 'my' ? 'mine' : 'theirs';

  function bubble(x) {
    const mine = x.dir === 'my';
    const body = x.fail ? `<p class="talk-out">${ico('triangle-alert')} Не удалось перевести.</p>`
      : x.out ? `<p class="talk-out" lang="${mine ? 'de' : MY}">${esc(x.out)}</p>` : `<p class="talk-out wait">${DOTS}Перевожу…</p>`;
    const btns = x.out ? `<div class="talk-btns"><button class="talk-link" data-act="again" data-id="${x.id}">${ico('volume-2')}Повторить</button>${mine ? `<button class="talk-link" data-show="${esc(x.out)}">${ico('expand')}Крупно</button>` : ''}</div>` : '';
    return `<span class="talk-who">${mine ? 'Вы сказали' : 'Собеседник сказал'}</span><p class="talk-src" lang="${mine ? MY : 'de'}">${esc(x.src)}</p><div class="talk-say">${body}${btns}</div>`;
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
    const title = !on ? (my ? 'Говорю я' : 'Говорят мне') : S.phase === 'wait' ? 'Секунду…' : S.phase === 'think' ? 'Перевожу…' : 'Слушаю…';
    const sub = !on ? (my ? 'телефон скажет по-немецки' : 'Deutsch · bitte sprechen') : S.phase === 'wait' ? (my ? '' : 'Einen Moment…') : S.phase === 'think' ? (my ? '' : 'Moment bitte…') : my ? 'нажмите, когда договорите' : 'Bitte sprechen · нажмите в конце';
    b.classList.toggle('on', on); b.dataset.phase = on ? S.phase : ''; b.disabled = !!S.listen && !on;
    put(b.children[1], `<i>${title}</i>`); put(b.children[2], `<i>${sub}</i>`);
  }

  const helpHtml = () => `<div class="talk-help"><div class="talk-top"><h2>Как пользоваться</h2>${ART.pic('talk', 'h')}</div>
        <ol class="talk-how"><li><span class="talk-key t-my">${MIC}</span><p>Нажмите внизу <b>«Говорю я»</b> и скажите фразу на своём языке — телефон произнесёт её по-немецки.</p></li>
        <li><span class="talk-key t-de">${MIC}</span><p>Когда отвечает врач или продавец — нажмите <b>«Говорят мне»</b> и поднесите телефон к нему. Вы услышите перевод.</p></li>
        <li><span class="talk-key">${SHORT}</span><p>Говорите короткими простыми фразами — так перевод точнее.</p></li></ol></div>`;
  function mainDraw(el) {
    const empty = !S.log.length, get = id => document.getElementById(id);
    if (!get('talk-log')) el.innerHTML = '<div id="talk-help"></div><p class="talk-foot" id="talk-foot"></p><div class="talk-log" id="talk-log"></div><div id="talk-now"></div><div id="talk-msg"></div>';
    put(get('talk-help'), empty && !S.listen ? helpHtml() : '');
    put(get('talk-foot'), `Перевод делает машина — возможны ошибки. Диагноз, дозы лекарств и всё, что нужно подписать, обязательно перепроверьте.${empty && !S.listen ? ' Речь распознаёт голосовая служба телефона (обычно через интернет). Разговор в приложении не сохраняется.' : ''}`);
    drawLog(); live();
    put(get('talk-msg'), S.msg ? `<div class="note red" role="alert">${ico('circle-alert')}<div><p>${esc(S.msg)}</p>${S.msgBtn ? `<button class="btn" data-act="perm">${ico('settings')}Открыть настройки</button>` : ''}</div></div>` : '');
  }

  /** Кнопки разговора живут вне прокручиваемой части экрана — между текстом и нижними вкладками. */
  const typeHtml = () => `<textarea id="talk-text" rows="2" aria-label="Напишите фразу" placeholder="Например: У меня болит спина"></textarea>
        <div class="talk-send"><button class="btn" data-act="send" data-dir="my">На немецкий</button><button class="btn accent" data-act="send" data-dir="de">С немецкого</button></div>`;
  const toolsHtml = () => `<button class="talk-tool" data-act="type">${ico(S.typing ? 'x' : 'pencil')}${S.typing ? 'Закрыть' : 'Написать'}</button>
        <button class="talk-tool" data-show="${esc(INTRO)}" data-hint="${esc(INTRO_HINT)}">${ico('message-circle')}Объяснить</button>
        ${S.log.length ? `<button class="talk-tool icon" data-act="clear" aria-label="Очистить">${ico('trash-2')}</button>` : ''}`;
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
    if (S.model === 'loading') return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Скачиваю языки…</h2><p>Это один раз, обычно 1–3 минуты. Не закрывайте приложение.</p><div class="talk-progress"><i></i></div></div></div>`;
    if (S.model === 'none') return `<div class="note red">${ico('circle-alert')}<p>На этом телефоне перевод не работает: нет нужных служб Google.</p></div>`;
    return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Один раз скачать языки</h2>
      <p>Чтобы переводить, телефону нужны языковые пакеты — примерно 60 МБ. Лучше скачивать через Wi-Fi. Потом перевод текста работает и без интернета, но чтобы телефон понимал речь на слух, обычно нужен интернет.</p>
      ${S.model === 'fail' ? `<div class="note red">${ico('circle-alert')}<p>${S.why === 'space' ? 'На телефоне мало свободного места. Освободите место и нажмите ещё раз.' : 'Не удалось скачать. Проверьте интернет и нажмите ещё раз.'}</p></div>` : ''}
      <button class="btn block" data-act="load">${ico('download')}Скачать языки</button></div></div>`;
  }

  function noPhoneHtml() {
    return `<div class="talk-hero">${ART.pic('talk', 'h')}<div><h2>Переводчик работает на телефоне</h2>
      <p>Живой перевод голосом есть в приложении «Опора» для Android: телефон слушает, переводит и говорит вслух.</p>
      <p>На компьютере пользуйтесь разговорником — готовые фразы с голосом.</p>
      <button class="btn block" data-go="german">Открыть разговорник</button></div></div>`;
  }

  function draw(end) {
    if (!onScreen()) return;
    const el = document.querySelector('#view .wrap'); if (!el) return;
    if (has() && S.model === 'ready') mainDraw(el);
    else el.innerHTML = !has() ? noPhoneHtml() : S.model ? setupHtml() : `<p class="muted" style="text-align:center;padding:2rem 0">Проверяю языки…</p>`;
    el.classList.add('stack', 'talk');
    dock(has() && S.model === 'ready');
    if (end || S.listen || S.msg) toEnd();
  }

  App.views.talk = {
    title: 'Переводчик',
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
      send(b) { const t = document.getElementById('talk-text'), v = t ? t.value.trim() : ''; if (!v) { toast('Сначала напишите фразу', 'info'); return; } t.value = ''; S.msg = ''; translate(b.dataset.dir, v); },
      clear() { S.log = []; S.msg = ''; try { br().talkHush(); } catch (e) { } draw(); },
      perm() { try { br().appSettings(); } catch (e) { } },
    },
  };
})();
