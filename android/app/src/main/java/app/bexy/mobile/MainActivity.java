package app.bexy.mobile;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** TEBHOS web sürümünü açar ve Bexy'yi sayfa yüklenmeden önce ekler. */
public class MainActivity extends Activity {
    private static final String ORIGIN = "https://tebhos.com";
    private static final int FILES = 1, MEDIA = 2;
    private WebView web;
    private FrameLayout frame;
    private View fullscreen;
    private WebChromeClient.CustomViewCallback fullscreenDone;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest mediaRequest;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        frame = new FrameLayout(this);
        frame.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) {
            frame.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        CookieManager.getInstance().setAcceptCookie(true);

        final String bexy = readBundle();
        final boolean early = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT);
        if (early) WebViewCompat.addDocumentStartJavaScript(web, bexy, Collections.singleton(ORIGIN));

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || isTebhos(r.getUrl())) return false;
                openOutside(r.getUrl());
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                if (!early && isTebhos(Uri.parse(url))) v.evaluateJavascript(bexy, null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                // .js ve .css gibi uzantılar Android'de tür olarak tanınmadığı için tüm dosyalar gösterilir.
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try {
                    startActivityForResult(i, FILES);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> askMedia(r));
            }

            @Override
            public void onShowCustomView(View v, CustomViewCallback cb) {
                fullscreen = v;
                fullscreenDone = cb;
                frame.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            }

            @Override
            public void onHideCustomView() {
                if (fullscreen != null) frame.removeView(fullscreen);
                fullscreen = null;
            }
        });
        web.setDownloadListener((url, agent, disposition, mime, length) -> {
            if (url.startsWith("https://")) openOutside(Uri.parse(url));
            else new AlertDialog.Builder(this).setMessage("Bu dosya uygulama içinden indirilemiyor. Tarayıcıdan deneyebilirsin.").setPositiveButton("Tamam", null).show();
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::goBack);
        web.loadUrl(ORIGIN + "/app");
    }

    private static boolean isTebhos(Uri u) {
        return "https".equals(u.getScheme()) && "tebhos.com".equals(u.getHost());
    }

    private void openOutside(Uri u) {
        String scheme = u.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme) && !"mailto".equals(scheme)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException ignored) {
        }
    }

    private void askMedia(PermissionRequest r) {
        if (!isTebhos(r.getOrigin())) {
            r.deny();
            return;
        }
        List<String> need = new ArrayList<>();
        for (String x : r.getResources()) {
            String p = permissionFor(x);
            if (p != null && checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
        }
        mediaRequest = r;
        if (need.isEmpty()) grantMedia();
        else requestPermissions(need.toArray(new String[0]), MEDIA);
    }

    private static String permissionFor(String resource) {
        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) return Manifest.permission.RECORD_AUDIO;
        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) return Manifest.permission.CAMERA;
        return null;
    }

    private void grantMedia() {
        if (mediaRequest == null) return;
        List<String> ok = new ArrayList<>();
        for (String x : mediaRequest.getResources()) {
            String p = permissionFor(x);
            if (p != null && checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED) ok.add(x);
        }
        if (ok.isEmpty()) mediaRequest.deny();
        else mediaRequest.grant(ok.toArray(new String[0]));
        mediaRequest = null;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code == MEDIA) grantMedia();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != FILES || fileCallback == null) return;
        Uri[] out = null;
        if (result == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                out = new Uri[data.getClipData().getItemCount()];
                for (int i = 0; i < out.length; i++) out[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data.getData() != null) {
                out = new Uri[]{data.getData()};
            }
        }
        fileCallback.onReceiveValue(out);
        fileCallback = null;
    }

    private String readBundle() {
        try (InputStream in = getAssets().open("bexy.js")) {
            byte[] all = new byte[in.available()];
            int at = 0, n;
            while (at < all.length && (n = in.read(all, at, all.length - at)) > 0) at += n;
            return new String(all, 0, at, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("bexy.js pakette yok", e);
        }
    }

    private void goBack() {
        if (fullscreen != null) fullscreenDone.onCustomViewHidden();
        else if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBack();
    }

    @Override
    protected void onPause() {
        super.onPause();
        CookieManager.getInstance().flush();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
