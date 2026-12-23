package de.opora.trier;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Point;
import android.util.Base64;
import android.webkit.WebView;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Чтение текста со снимка без интернета. Снимок не сохраняется и никуда не отправляется.
 * Странице возвращаются слова с координатами четырёх углов — строки чека она собирает сама.
 */
class Ocr {
    private final WebView web;
    private TextRecognizer reader;

    Ocr(WebView web) { this.web = web; }

    /** Вызывается из потока моста страницы, поэтому разбор снимка не задерживает экран. */
    synchronized void read(String id, String jpegBase64) {
        try {
            byte[] b = Base64.decode(jpegBase64, Base64.DEFAULT);
            Bitmap bmp = BitmapFactory.decodeByteArray(b, 0, b.length);
            if (bmp == null) { send(id, null); return; }
            if (reader == null) reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            reader.process(InputImage.fromBitmap(bmp, 0))
                    .addOnSuccessListener(t -> send(id, words(t)))
                    .addOnFailureListener(e -> send(id, null));
        } catch (Throwable e) {
            send(id, null);
        }
    }

    private static JSONArray words(Text text) {
        JSONArray out = new JSONArray();
        for (Text.TextBlock block : text.getTextBlocks())
            for (Text.Line line : block.getLines())
                for (Text.Element el : line.getElements()) {
                    Point[] p = el.getCornerPoints();
                    if (p == null || p.length < 4) continue;
                    JSONArray w = new JSONArray();
                    w.put(el.getText());
                    for (int i = 0; i < 4; i++) { w.put(p[i].x); w.put(p[i].y); }
                    out.put(w);
                }
        return out;
    }

    private void send(String id, JSONArray words) {
        String js = "window.__ocr && window.__ocr(" + JSONObject.quote(id) + "," + (words == null ? "null" : words.toString()) + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }

    synchronized void release() {
        if (reader != null) { reader.close(); reader = null; }
    }
}
