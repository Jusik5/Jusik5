package de.opora.trier;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.provider.MediaStore;
import android.net.Uri;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Оболочка для Android: показывает общее веб-приложение из assets во встроенном WebView.
 * Мост AndroidBridge даёт странице озвучку немецких фраз и сохранение файлов.
 */
public class MainActivity extends Activity {
    private static final int REQ_SAVE = 1;
    private static final int REQ_PICK = 2;
    private static final String HOME = "file:///android_asset/index.html";

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private String pendingContent;
    /** Файл в виде байтов (PDF), ожидающий выбора папки. */
    private byte[] pendingBytes;
    private ValueCallback<Uri[]> filePathCallback;
    /** Снимок чека, сделанный камерой: удаляется, как только приложение его прочитало. */
    private Uri cameraUri;
    private Uri oldCameraUri;
    private Talk talk;
    private Ocr ocr;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        // службы расписаний и карт просят приложение называть себя и давать контакт
        s.setUserAgentString(s.getUserAgentString() + " Opora/" + BuildConfig.VERSION_NAME + " (+https://github.com/jusik5/jusik5; office@nephritegroup.uk)");
        s.setMediaPlaybackRequiresUserGesture(false);

        talk = new Talk(this, web);
        ocr = new Ocr(web);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("file".equals(uri.getScheme())) return false;
                openExternal(uri);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                dropPhoto(oldCameraUri); oldCameraUri = cameraUri; cameraUri = null;
                String[] types = params.getAcceptTypes();
                boolean image = types != null && types.length > 0 && types[0] != null && types[0].startsWith("image/");
                // «Сфотографировать»: открываем камеру телефона; снимок временно кладётся в галерею
                if (image && params.isCaptureEnabled() && Build.VERSION.SDK_INT >= 29) {
                    try {
                        ContentValues v = new ContentValues();
                        v.put(MediaStore.Images.Media.DISPLAY_NAME, "opora-chek-" + System.currentTimeMillis() + ".jpg");
                        v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        cameraUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                        Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        cam.putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
                        cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                        startActivityForResult(cam, REQ_PICK);
                        return true;
                    } catch (Exception e) {
                        dropPhoto(cameraUri); cameraUri = null;   // камеры нет — предложим выбрать снимок
                    }
                }
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(image ? "image/*" : "*/*");
                try {
                    startActivityForResult(i, REQ_PICK);
                } catch (ActivityNotFoundException e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(Locale.GERMANY);
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
                tts.setSpeechRate(0.85f);
            }
        });

        if (state != null) web.restoreState(state);
        else web.loadUrl(HOME);
    }

    private void openExternal(Uri uri) {
        try {
            String scheme = uri.getScheme();
            Intent i = "tel".equals(scheme) ? new Intent(Intent.ACTION_DIAL, uri) : new Intent(Intent.ACTION_VIEW, uri);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Нет программы, чтобы открыть ссылку", Toast.LENGTH_SHORT).show();
        }
    }

    private class Bridge {
        /** Полосы телефона вверху и внизу — в цвет светлого или тёмного вида приложения. */
        @JavascriptInterface
        public void bars(boolean dark) {
            runOnUiThread(() -> {
                android.view.Window w = getWindow();
                android.view.View d = w.getDecorView();
                int f = d.getSystemUiVisibility(), light = android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                w.setStatusBarColor(dark ? 0xFF111B33 : 0xFFE6F1FB);
                if (android.os.Build.VERSION.SDK_INT >= 27) {
                    light |= android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    w.setNavigationBarColor(dark ? 0xFF1C2745 : 0xFFFFFFFF);
                }
                d.setSystemUiVisibility(dark ? f & ~light : f | light);
            });
        }


        @JavascriptInterface
        public void speak(String text) {
            runOnUiThread(() -> {
                if (ttsReady) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "opora");
                else Toast.makeText(MainActivity.this, "Немецкий голос не установлен: Настройки → Синтез речи", Toast.LENGTH_LONG).show();
            });
        }

        /** Приложение передаёт список дел со сроками; телефон напомнит о них утром. */
        @JavascriptInterface
        public void setReminders(String json) {
            getSharedPreferences(ReminderReceiver.PREFS, MODE_PRIVATE).edit().putString(ReminderReceiver.KEY, json).apply();
            ReminderReceiver.schedule(MainActivity.this);
            if (Build.VERSION.SDK_INT >= 33 && json.contains("\"t\"")
                    && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 7));
            }
        }

        /** Отправить текст (код переноса) через любое приложение: WhatsApp, Telegram, почту. */
        @JavascriptInterface
        public void shareText(String text) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
        }

        /* Живой переводчик: речь → текст → перевод → голос. Ответы приходят странице в window.__talk. */
        @JavascriptInterface
        public boolean talkAvailable() { return true; }

        @JavascriptInterface
        public void talkListen(String lang) { runOnUiThread(() -> talk.listen(lang)); }

        @JavascriptInterface
        public void talkStop() { runOnUiThread(() -> talk.stop()); }

        @JavascriptInterface
        public void talkCancel() { runOnUiThread(() -> talk.cancel()); }

        @JavascriptInterface
        public void talkStatus(String from, String to) { runOnUiThread(() -> talk.status(from, to)); }

        @JavascriptInterface
        public void talkPrepare(String from, String to) { runOnUiThread(() -> talk.prepare(from, to)); }

        @JavascriptInterface
        public void talkTranslate(String id, String text, String from, String to) { runOnUiThread(() -> talk.translate(id, text, from, to)); }

        @JavascriptInterface
        public void talkSay(String text, String lang) { runOnUiThread(() -> talk.say(text, lang)); }

        @JavascriptInterface
        public void talkHush() { runOnUiThread(() -> talk.hush()); }

        /* Чтение текста со снимка (чек, письмо) на самом телефоне. Ответ приходит в window.__ocr. */
        @JavascriptInterface
        public boolean ocrAvailable() { return true; }

        @JavascriptInterface
        public void ocrRead(String id, String jpegBase64) { ocr.read(id, jpegBase64); }

        /** Открыть настройки приложения: включить микрофон, если доступ был запрещён. */
        @JavascriptInterface
        public void appSettings() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void print() {
            runOnUiThread(() -> {
                PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                if (pm != null) pm.print("Opora", web.createPrintDocumentAdapter("Opora"), new PrintAttributes.Builder().build());
            });
        }

        @JavascriptInterface
        public void saveFileBase64(String name, String mime, String base64) {
            byte[] bytes;
            try { bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT); } catch (Exception e) { return; }
            startSave(name, mime, "", bytes);
        }

        @JavascriptInterface
        public void saveFile(String name, String mime, String content) {
            startSave(name, mime, content, null);
        }

        /** Одно сохранение за раз: второе нажатие, пока открыт выбор папки, не должно подменить содержимое первого. */
        private void startSave(String name, String mime, String content, byte[] bytes) {
            if (pendingContent != null) return;
            pendingContent = content;
            pendingBytes = bytes;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(mime);
            i.putExtra(Intent.EXTRA_TITLE, name);
            runOnUiThread(() -> {
                try {
                    startActivityForResult(i, REQ_SAVE);
                } catch (ActivityNotFoundException e) {
                    pendingContent = null;
                    pendingBytes = null;
                    Toast.makeText(MainActivity.this, "Не удалось открыть выбор папки", Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == REQ_PICK) {
            if (filePathCallback != null) {
                Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
                if (cameraUri != null) {
                    if (result == RESULT_OK) uri = cameraUri; else { dropPhoto(cameraUri); cameraUri = null; }
                }
                filePathCallback.onReceiveValue(uri != null ? new Uri[]{uri} : null);
                filePathCallback = null;
            }
        } else if (request == REQ_SAVE) {
            if (result == RESULT_OK && data != null && data.getData() != null && pendingContent == null) {
                // приложение перезапускалось, пока был открыт выбор папки: содержимое потеряно — убираем пустой файл и говорим об этом
                try { android.provider.DocumentsContract.deleteDocument(getContentResolver(), data.getData()); } catch (Exception ignored) { }
                Toast.makeText(this, "Не удалось сохранить файл. Нажмите кнопку ещё раз.", Toast.LENGTH_LONG).show();
            } else if (result == RESULT_OK && data != null && data.getData() != null && pendingContent != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    out.write(pendingBytes != null ? pendingBytes : pendingContent.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "Файл сохранён", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(this, "Не удалось сохранить файл", Toast.LENGTH_SHORT).show();
                }
            }
            pendingContent = null;
            pendingBytes = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == Talk.REQ_MIC && talk != null) talk.onMicPermission(results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED);
    }

    @Override
    protected void onPause() {
        if (talk != null) { talk.pause(); talk.hush(); }
        super.onPause();
    }

    /** «Назад»: страница сама решает — закрыть окно, вернуться на шаг или выйти из приложения. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__back ? window.__back() : 'exit'", result -> {
            if (result == null || result.contains("exit")) finish();
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    private void dropPhoto(Uri u) {
        if (u == null) return;
        try { getContentResolver().delete(u, null, null); } catch (Exception ignored) { }
    }

    @Override
    protected void onDestroy() {
        dropPhoto(cameraUri); dropPhoto(oldCameraUri);
        if (talk != null) talk.release();
        if (ocr != null) ocr.release();
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
