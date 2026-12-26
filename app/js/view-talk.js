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
  /* свои сплошные значки больших кнопок: микрофон и «стоп» */
  const MIC = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1a6 6 0 016 6v9a6 6 0 01-12 0V7a6 6 0 016-6zM5 14h3.5v2a7.5 7.5 0 0015 0v-2H27v2a11 11 0 01-9.2 10.8V31h-3.6v-4.2A11 11 0 015 16z"/></svg>', STOP = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 5h22v22H5z"/></svg>';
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
    if (p) translate(dir, p); else { S.msg = msg || MSG.nospeech; draw(); }
  }
  function watch(ms, msg) { stopTimer(); S.timer = setTimeout(() => { S.timer = 0; giveUp(msg); }, ms); }
  /** Показать конец разговора; если последний перевод длиннее экрана — его начало. */
  function toEnd() {
    const v = document.getElementById('view'); if (!v) return; let top = v.scrollHeight - v.clientHeight;
    const all = v.querySelectorAll('.talk-item'), l = all[all.length - 1];
    if (l && !S.listen && !S.msg) top = Math.min(top, v.scrollTop + l.getBoundingClientRect().top - v.getBoundingClientRect().top - 6);
    v.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  }

  function translate(dir, text) {
    const item = { id: String(++S.seq), dir, src: text, out: '', fail: false };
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
      const n = document.getElementById('talk-live'); if (n) n.textContent = S.partial;
      if (S.phase !== 'wait') return;
      S.phase = 'hear'; watch(60000);
    }
    else if (type === 'end') { if (!S.listen) return; if (S.phase !== 'think') { S.phase = 'think'; watch(10000); } }
    else if (type === 'final') { const dir = S.listen; reset(); if (dir && d.text) { translate(dir, d.text); return; } }
    else if (type === 'error') { reset(); if (d.code !== 'cancel') { S.msg = MSG[d.code] || MSG.fail; S.msgBtn = d.code === 'permoff'; } }
    else if (type === 'tr' || type === 'trfail') {
      const item = S.log.find(x => x.id === String(d.id)); if (!item) return;
      if (type === 'tr' && d.text) { item.out = d.text; if (onScreen() && !S.listen) say(item); }
      else { item.fail = true; try { br().talkStatus(MY, DE); } catch (e) { } }
      const l = document.getElementById('talk-log');
      if (l && onScreen()) { l.innerHTML = S.log.map(bubble).join(''); toEnd(); return; }
    }
    else if (type === 'novoice') { S.msgBtn = false; S.msg = String(d.lang || '').slice(0, 2) === 'de' ? 'Телефон не смог произнести по-немецки (нет немецкого голоса или нет интернета). Нажмите «Крупно» и покажите экран собеседнику.' : 'Телефон не смог произнести перевод вслух (нет голоса для вашего языка или нет интернета). Перевод написан на экране — прочитайте его.'; }
    else return;
    draw(type === 'tr' || type === 'trfail');
  };

  function bubble(x) {
    const mine = x.dir === 'my';
    const body = x.fail ? `<p class="talk-out">${ico('triangle-alert')} Не удалось перевести.</p>`
      : x.out ? `<p class="talk-out" lang="${mine ? 'de' : MY}">${esc(x.out)}</p>` : `<p class="talk-out wait">Перевожу…</p>`;
    const btns = x.out ? `<div class="talk-btns"><button class="talk-link" data-act="again" data-id="${x.id}">${ico('volume-2')}Повторить</button>${mine ? `<button class="talk-link" data-show="${esc(x.out)}">${ico('expand')}Крупно</button>` : ''}</div>` : '';
    return `<div class="talk-item ${mine ? 'mine' : 'theirs'}"><span class="talk-who">${mine ? 'Вы сказали' : 'Собеседник сказал'}</span><p class="talk-src" lang="${mine ? MY : 'de'}">${esc(x.src)}</p><div class="talk-say">${body}${btns}</div></div>`;
  }

  function micBtn(dir) {
    const on = S.listen === dir, other = S.listen && !on, my = dir === 'my';
    // надписи короткие: кнопка всегда одного размера и не сдвигается
    const title = !on ? (my ? 'Говорю я' : 'Говорят мне') : S.phase === 'wait' ? 'Секунду…' : S.phase === 'think' ? 'Перевожу…' : 'Слушаю…';
    const sub = !on ? (my ? 'телефон скажет по-немецки' : 'Deutsch · bitte sprechen') : S.phase === 'wait' ? (my ? '' : 'Einen Moment…') : S.phase === 'think' ? (my ? '' : 'Moment bitte…') : my ? 'нажмите, когда договорите' : 'Bitte sprechen · нажмите в конце';
    return `<button class="talk-mic t-${dir} ${on ? 'on' : ''}" data-act="mic" data-dir="${dir}" ${other ? 'disabled' : ''}><span class="talk-mic-ico">${on ? STOP : MIC}</span><b>${title}</b><span>${sub}</span></button>`;
  }

  function mainHtml() {
    const empty = !S.log.length;
    return `
      ${empty && !S.listen ? `<h2>Как пользоваться</h2>
        <ol class="talk-how"><li><span class="talk-key t-my">${MIC}</span><p>Нажмите внизу <b>«Говорю я»</b> и скажите фразу на своём языке — телефон произнесёт её по-немецки.</p></li>
        <li><span class="talk-key t-de">${MIC}</span><p>Когда отвечает врач или продавец — нажмите <b>«Говорят мне»</b> и поднесите телефон к нему. Вы услышите перевод.</p></li>
        <li>${ART.pic('talk', 's')}<p>Говорите короткими простыми фразами — так перевод точнее.</p></li></ol>` : ''}
      <p class="talk-foot">Перевод делает машина — возможны ошибки. Диагноз, дозы лекарств и всё, что нужно подписать, обязательно перепроверьте.${empty ? ' Речь распознаёт голосовая служба телефона (обычно через интернет). Разговор в приложении не сохраняется.' : ''}</p>
      <div class="talk-log" id="talk-log">${S.log.map(bubble).join('')}</div>
      ${S.listen ? `<div class="talk-live"><span class="talk-dot"></span><p id="talk-live">${esc(S.partial)}</p></div>` : ''}
      ${S.msg ? `<div class="note red">${ico('circle-alert')}<div><p>${esc(S.msg)}</p>${S.msgBtn ? `<button class="btn sm" data-act="perm" style="margin-top:.5rem">${ico('settings')}Открыть настройки</button>` : ''}</div></div>` : ''}`;
  }

  /** Кнопки разговора живут вне прокручиваемой части экрана — между текстом и нижними вкладками. */
  function dockHtml() {
    return `${S.typing ? `<div class="talk-type"><textarea id="talk-text" rows="2" aria-label="Напишите фразу" placeholder="Например: У меня болит спина"></textarea>
        <div class="talk-send"><button class="btn" data-act="send" data-dir="my">На немецкий</button><button class="btn accent" data-act="send" data-dir="de">С немецкого</button></div></div>` : ''}
      <div class="talk-bar">${micBtn('my')}${micBtn('de')}</div>
      <div class="talk-tools"><button class="talk-tool" data-act="type">${ico(S.typing ? 'x' : 'pencil')}${S.typing ? 'Закрыть' : 'Написать'}</button>
        <button class="talk-tool" data-show="${esc(INTRO)}" data-hint="${esc(INTRO_HINT)}">${ico('message-circle')}Объяснить</button>
        ${S.log.length ? `<button class="talk-tool icon" data-act="clear" aria-label="Очистить">${ico('trash-2')}</button>` : ''}</div>`;
  }
  function dock(on) {
    let d = document.getElementById('talk-dock');
    if (!on) { if (d) d.remove(); return; }
    if (!d) { d = document.createElement('div'); d.id = 'talk-dock'; document.getElementById('view').after(d); }
    d.className = 'talk-dock' + (S.typing ? '' : ' idle');
    d.innerHTML = dockHtml();
  }

  function setupHtml() {
    if (S.model === 'loading') return `<div class="card lead-card">${ART.pic('talk', 's')}<div><h2>Скачиваю языки…</h2><p>Это один раз, обычно 1–3 минуты. Не закрывайте приложение.</p><div class="talk-progress"><i></i></div></div></div>`;
    if (S.model === 'none') return `<div class="note red">${ico('circle-alert')}<p>На этом телефоне перевод не работает: нет нужных служб Google.</p></div>`;
    return `<div class="card lead-card">${ART.pic('talk', 's')}<div><h2>Один раз скачать языки</h2>
      <p>Чтобы переводить, телефону нужны языковые пакеты — примерно 60 МБ. Лучше скачивать через Wi-Fi. Потом перевод текста работает и без интернета, но чтобы телефон понимал речь на слух, обычно нужен интернет.</p>
      ${S.model === 'fail' ? `<div class="note red">${ico('circle-alert')}<p>${S.why === 'space' ? 'На телефоне мало свободного места. Освободите место и нажмите ещё раз.' : 'Не удалось скачать. Проверьте интернет и нажмите ещё раз.'}</p></div>` : ''}
      <button class="btn block" data-act="load">${ico('download')}Скачать языки</button></div></div>`;
  }

  function noPhoneHtml() {
    return `<div class="card lead-card">${ART.pic('talk', 's')}<div><h2>Переводчик работает на телефоне</h2>
      <p>Живой перевод голосом есть в приложении «Опора» для Android: телефон слушает, переводит и говорит вслух.</p>
      <p>На компьютере пользуйтесь разговорником — готовые фразы с голосом.</p>
      <button class="btn block" data-go="german">Открыть разговорник</button></div></div>`;
  }

  function draw(end) {
    if (!onScreen()) return;
    const el = document.querySelector('#view .wrap'); if (!el) return;
    const keep = document.getElementById('talk-text'), val = keep ? keep.value : '', focus = keep && document.activeElement === keep;
    el.innerHTML = !has() ? noPhoneHtml() : S.model === 'ready' ? mainHtml() : S.model ? setupHtml() : `<p class="muted" style="text-align:center;padding:2rem 0">Проверяю языки…</p>`;
    el.classList.add('stack', 'talk');
    dock(has() && S.model === 'ready');
    const t = document.getElementById('talk-text'); if (t && val) t.value = val; if (t && focus) t.focus();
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
