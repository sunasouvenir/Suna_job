package kr.malmun.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

/**
 * 말문 웹앱을 담는 화면. 웹앱은 앱 안(assets/www)에 들어 있어서 인터넷 없이도 공부할 수 있어요.
 * 웹앱이 부르는 window.MalmunApp으로 폰의 음성 읽기(TTS)와 음성 인식을 연결해요.
 */
public class MainActivity extends ComponentActivity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int REQ_MIC = 7;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private SpeechRecognizer rec;
    private boolean listening = false;
    private boolean wantListen = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // 학습 기록(localStorage)
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);                     // 폰 글꼴 크기 설정에 레이아웃이 깨지지 않게

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;                    // 바깥 링크는 브라우저로
            }
        });
        web.addJavascriptInterface(new Bridge(), "MalmunApp");

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(Locale.US);
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("(window.malmunBack&&window.malmunBack())?'y':'n'", v -> {
                    if (v == null || !v.contains("y")) finish();
                });
            }
        });

        if (saved != null) web.restoreState(saved); else web.loadUrl(HOME);
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override protected void onPause() { super.onPause(); stopRec(); if (tts != null) tts.stop(); }

    @Override protected void onDestroy() {
        if (rec != null) rec.destroy();
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    // ── 웹앱으로 소식 보내기
    private void js(String fn, String arg) {
        String a = arg == null ? "" : JSONObject.quote(arg);
        runOnUiThread(() -> web.evaluateJavascript("window.__mn&&window.__mn." + fn + "(" + a + ")", null));
    }

    // ── 음성 인식
    private boolean micGranted() {
        return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    private void startRec() {
        if (!micGranted()) {
            wantListen = true;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            return;
        }
        if (rec == null) {
            rec = SpeechRecognizer.createSpeechRecognizer(this);
            rec.setRecognitionListener(new Listener());
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        // 말을 잠깐 멈춰도 바로 끊기지 않게
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1800L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
        if (tts != null) tts.stop();
        try { rec.startListening(i); listening = true; }
        catch (Exception e) { js("error", "start_failed"); }
    }

    private void stopRec() {
        if (rec != null && listening) { try { rec.stopListening(); } catch (Exception ignored) {} }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code != REQ_MIC || !wantListen) return;
        wantListen = false;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startRec();
        else js("error", "not_granted");
    }

    private class Listener implements RecognitionListener {
        @Override public void onReadyForSpeech(Bundle b) { js("state", "listening"); }
        @Override public void onBeginningOfSpeech() {}
        @Override public void onRmsChanged(float v) {}
        @Override public void onBufferReceived(byte[] b) {}
        @Override public void onEndOfSpeech() {}
        @Override public void onEvent(int t, Bundle b) {}
        @Override public void onPartialResults(Bundle b) {
            ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (r != null && !r.isEmpty()) js("partial", r.get(0));
        }
        @Override public void onResults(Bundle b) {
            listening = false;
            ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (r != null && !r.isEmpty()) { js("partial", ""); js("final", r.get(0)); }
            js("state", "idle");
        }
        @Override public void onError(int e) {
            listening = false;
            js("error", e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not_granted" : "error");
        }
    }

    // ── 웹앱이 부르는 기능
    private class Bridge {
        @JavascriptInterface public void speak(String text, double rate) {
            if (tts == null || !ttsReady) return;
            tts.setSpeechRate((float) Math.max(.5, Math.min(1.6, rate)));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "malmun");
        }
        @JavascriptInterface public boolean canSpeak() { return ttsReady; }
        @JavascriptInterface public boolean hasMic() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void startListen() { runOnUiThread(MainActivity.this::startRec); }
        @JavascriptInterface public void stopListen() { runOnUiThread(MainActivity.this::stopRec); }
        @JavascriptInterface public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("말문 기록", text));
        }
    }
}
