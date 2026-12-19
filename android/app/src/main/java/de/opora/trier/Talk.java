package de.opora.trier;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.os.Bundle;
import android.os.SystemClock;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.WebView;

import com.google.mlkit.common.MlKitException;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Живой переводчик: слушает речь (служба распознавания телефона), переводит на самом телефоне
 * (языковые пакеты скачиваются один раз) и произносит перевод голосом телефона.
 * Все методы вызываются в главном потоке. Странице события уходят через window.__talk(тип, данные).
 */
final class Talk implements RecognitionListener {
    static final int REQ_MIC = 8;

    private final Activity act;
    private final WebView web;
    private SpeechRecognizer rec;
    /** Идёт ли сейчас приём речи: ответы распознавателя после отмены не нужны. */
    private boolean active;
    private String lastPartial = "";
    private String pendingLang;
    /** Когда показали запрос доступа к микрофону: мгновенный отказ значит, что окно не показывалось («больше не спрашивать»). */
    private long askedAt;
    private final Map<String, Translator> translators = new HashMap<>();
    private TextToSpeech voice;
    private boolean voiceReady;
    private boolean voiceFailed;
    private String queuedText, queuedLang;

    Talk(Activity act, WebView web) {
        this.act = act;
        this.web = web;
    }

    private void emit(String type, JSONObject data) {
        final String js = "window.__talk&&window.__talk(" + JSONObject.quote(type) + "," + (data == null ? "{}" : data.toString()) + ")";
        act.runOnUiThread(() -> web.evaluateJavascript(js, null));
    }

    private static JSONObject obj(Object... kv) {
        JSONObject o = new JSONObject();
        try {
            for (int i = 0; i + 1 < kv.length; i += 2) o.put(String.valueOf(kv[i]), kv[i + 1]);
        } catch (Exception ignored) { }
        return o;
    }

    private void error(String code) {
        emit("error", obj("code", code));
    }

    /* ---------- распознавание речи ---------- */

    void listen(String lang) {
        if (act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingLang = lang;
            askedAt = SystemClock.elapsedRealtime();
            emit("ask", null);
            act.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(act)) {
            error("nosvc");
            return;
        }
        hush();
        try {
            if (rec == null) {
                rec = SpeechRecognizer.createSpeechRecognizer(act);
                rec.setRecognitionListener(this);
            } else if (active) {
                rec.cancel();
            }
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, act.getPackageName());
            lastPartial = "";
            active = true;
            rec.startListening(i);
        } catch (Exception e) {
            active = false;
            dropRecognizer();
            error("nosvc");
        }
    }

    /** Ответ на запрос доступа к микрофону. */
    void onMicPermission(boolean granted) {
        String lang = pendingLang;
        pendingLang = null;
        if (lang == null) return;
        if (granted) listen(lang);
        else {
            boolean noDialog = SystemClock.elapsedRealtime() - askedAt < 500 && !act.shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO);
            error(noDialog ? "permoff" : "perm");
        }
    }

    /** «Я закончил говорить»: распознаватель отдаёт то, что услышал. */
    void stop() {
        if (rec != null && active) {
            try { rec.stopListening(); } catch (Exception ignored) { }
        }
    }

    /** Страница просит прервать приём речи без результата. */
    void cancel() {
        pendingLang = null;
        pause();
    }

    /** Приложение ушло с экрана (в том числе под окно запроса доступа): приём речи прерываем, сам запрос остаётся в силе. */
    void pause() {
        if (rec != null && active) {
            active = false;
            try { rec.cancel(); } catch (Exception ignored) { }
            error("cancel");
        }
    }

    private void dropRecognizer() {
        if (rec != null) {
            try { rec.destroy(); } catch (Exception ignored) { }
            rec = null;
        }
    }

    private static String first(Bundle b) {
        if (b == null) return "";
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() || l.get(0) == null ? "" : l.get(0).trim();
    }

    @Override public void onReadyForSpeech(Bundle params) { if (active) emit("ready", null); }
    @Override public void onBeginningOfSpeech() { }
    @Override public void onRmsChanged(float rmsdB) { }
    @Override public void onBufferReceived(byte[] buffer) { }
    @Override public void onEndOfSpeech() { if (active) emit("end", null); }
    @Override public void onEvent(int eventType, Bundle params) { }

    @Override
    public void onPartialResults(Bundle partial) {
        if (!active) return;
        String t = first(partial);
        if (t.isEmpty()) return;
        lastPartial = t;
        emit("partial", obj("text", t));
    }

    @Override
    public void onResults(Bundle results) {
        if (!active) return;
        active = false;
        String t = first(results);
        if (t.isEmpty()) t = lastPartial;
        if (t.isEmpty()) error("nospeech");
        else emit("final", obj("text", t));
    }

    @Override
    public void onError(int code) {
        if (!active) return;
        active = false;
        boolean quiet = code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT;
        if (quiet && !lastPartial.isEmpty()) {
            emit("final", obj("text", lastPartial));
            return;
        }
        String c;
        switch (code) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: c = "nospeech"; break;
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER: c = "network"; break;
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: c = "svcperm"; break;
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: c = "busy"; break;
            case 12: /* ERROR_LANGUAGE_NOT_SUPPORTED */
            case 13: /* ERROR_LANGUAGE_UNAVAILABLE */ c = "lang"; break;
            default: c = "fail";
        }
        // после сбоя распознаватель на части телефонов остаётся «занятым» — создадим новый при следующем нажатии
        if (!"nospeech".equals(c)) dropRecognizer();
        error(c);
    }

    /* ---------- перевод ---------- */

    private Translator translator(String from, String to) {
        String a = TranslateLanguage.fromLanguageTag(from), b = TranslateLanguage.fromLanguageTag(to);
        if (a == null || b == null) return null;
        String key = a + ">" + b;
        Translator t = translators.get(key);
        if (t == null) {
            t = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(a).setTargetLanguage(b).build());
            translators.put(key, t);
        }
        return t;
    }

    /** Скачаны ли языковые пакеты для этой пары. */
    void status(String from, String to) {
        final String a = TranslateLanguage.fromLanguageTag(from), b = TranslateLanguage.fromLanguageTag(to);
        if (a == null || b == null) {
            emit("status", obj("ready", false, "unsupported", true));
            return;
        }
        try {
            RemoteModelManager.getInstance().getDownloadedModels(TranslateRemoteModel.class)
                .addOnSuccessListener(models -> {
                    boolean hasA = TranslateLanguage.ENGLISH.equals(a), hasB = TranslateLanguage.ENGLISH.equals(b);
                    for (TranslateRemoteModel m : models) {
                        if (a.equals(m.getLanguage())) hasA = true;
                        if (b.equals(m.getLanguage())) hasB = true;
                    }
                    emit("status", obj("ready", hasA && hasB));
                })
                .addOnFailureListener(e -> emit("status", obj("ready", false)));
        } catch (Exception e) {
            emit("status", obj("ready", false, "unsupported", true));
        }
    }

    /** Скачать языковые пакеты (нужен интернет, один раз). */
    void prepare(String from, String to) {
        Translator t;
        try { t = translator(from, to); } catch (Exception e) { t = null; }
        if (t == null) {
            emit("model", obj("ok", false, "why", "net"));
            return;
        }
        // без сети загрузка не падает, а молча ждёт — проверяем связь сами
        try {
            ConnectivityManager cm = (ConnectivityManager) act.getSystemService(Activity.CONNECTIVITY_SERVICE);
            if (cm != null && cm.getActiveNetwork() == null) {
                emit("model", obj("ok", false, "why", "net"));
                return;
            }
        } catch (Exception ignored) { }
        t.downloadModelIfNeeded(new DownloadConditions.Builder().build())
            .addOnSuccessListener(v -> emit("model", obj("ok", true)))
            .addOnFailureListener(e -> {
                boolean space = e instanceof MlKitException && ((MlKitException) e).getErrorCode() == MlKitException.NOT_ENOUGH_SPACE;
                emit("model", obj("ok", false, "why", space ? "space" : "net"));
            });
    }

    void translate(final String id, final String text, String from, String to) {
        Translator t0;
        try { t0 = translator(from, to); } catch (Exception e) { t0 = null; }
        final Translator t = t0;
        if (t == null) {
            emit("trfail", obj("id", id));
            return;
        }
        t.downloadModelIfNeeded(new DownloadConditions.Builder().build())
            .onSuccessTask(v -> t.translate(text))
            .addOnSuccessListener(s -> emit("tr", obj("id", id, "text", s == null ? "" : s)))
            .addOnFailureListener(e -> emit("trfail", obj("id", id)));
    }

    /* ---------- голос ---------- */

    void say(String text, String lang) {
        if (voiceFailed) {
            emit("novoice", obj("lang", lang));
            return;
        }
        if (voice == null) {
            queuedText = text;
            queuedLang = lang;
            voice = new TextToSpeech(act, status -> {
                if (status != TextToSpeech.SUCCESS) {
                    voiceFailed = true;
                    String l = queuedLang;
                    queuedText = null; queuedLang = null;
                    if (l != null) emit("novoice", obj("lang", l));
                    return;
                }
                voiceReady = true;
                voice.setSpeechRate(0.9f);
                voice.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { emit("spoken", null); }
                    @Override public void onError(String id) {
                        emit("novoice", obj("lang", id != null && id.startsWith("talk:") ? id.substring(5) : ""));
                    }
                });
                String t = queuedText, l = queuedLang;
                queuedText = null; queuedLang = null;
                if (t != null) say(t, l);
            });
            return;
        }
        if (!voiceReady) {
            queuedText = text;
            queuedLang = lang;
            return;
        }
        int r = voice.setLanguage(Locale.forLanguageTag(lang));
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
            emit("novoice", obj("lang", lang));
            return;
        }
        if (voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "talk:" + lang) != TextToSpeech.SUCCESS) emit("novoice", obj("lang", lang));
    }

    void hush() {
        queuedText = null;
        queuedLang = null;
        if (voice != null && voiceReady) {
            try { voice.stop(); } catch (Exception ignored) { }
        }
    }

    void release() {
        active = false;
        dropRecognizer();
        for (Translator t : translators.values()) {
            try { t.close(); } catch (Exception ignored) { }
        }
        translators.clear();
        if (voice != null) {
            try { voice.shutdown(); } catch (Exception ignored) { }
            voice = null;
        }
    }
}
