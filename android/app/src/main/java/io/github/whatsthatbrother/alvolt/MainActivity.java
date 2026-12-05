package io.github.whatsthatbrother.alvolt;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * AL Simulator for Android: the web app from docs/ runs from the APK's assets in a WebView.
 *
 * Files are served at https://appassets.androidplatform.net/assets/… by WebViewAssetLoader, so ES modules,
 * fetch() and localStorage behave as on the website (a real https origin, not file://). The progress stays in
 * localStorage under the same key as on the web. The page talks to the phone through window.AndroidBridge:
 * print() for the certificate and saveFile() for the progress export.
 */
public class MainActivity extends ComponentActivity {

    private static final String TAG = "ALSimulator";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/assets/app/index.html#/akademia";
    private static final String SITE_URL = "https://whatsthatbrother.github.io/alvolt/";

    private WebView web;
    private WebViewAssetLoader assets;

    // <input type="file"> (progress import)
    private ValueCallback<Uri[]> pendingChooser;
    private ActivityResultLauncher<Intent> chooserLauncher;

    // AndroidBridge.saveFile(): the text waits here while the user picks where to save it
    private String pendingSaveText;
    private ActivityResultLauncher<String> saveLauncher;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Draw behind the system bars and pad the page by their size (Android 15 always draws edge to edge).
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.page));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.page));
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        WindowCompat.getInsetsController(getWindow(), root).setAppearanceLightStatusBars(true);
        WindowCompat.getInsetsController(getWindow(), root).setAppearanceLightNavigationBars(true);
        // the frame takes the bars' size as padding; a WebView's own padding would let the page slide under it
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        assets = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage: alsim.progress.v1
        s.setAllowFileAccess(false);           // everything comes through the asset loader
        s.setAllowContentAccess(false);
        s.setTextZoom(100);                    // the layout is sized in CSS; system font scaling would break it
        s.setSupportZoom(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assets.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (HOST.equals(url.getHost())) {
                    // only the app itself loads here; the old "../" link to the website goes to the browser
                    String path = url.getPath() == null ? "" : url.getPath();
                    if (path.startsWith("/assets/app/")) return false;
                    openOutside(Uri.parse(SITE_URL));
                    return true;
                }
                openOutside(url);
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.println(m.messageLevel() == ConsoleMessage.MessageLevel.ERROR ? Log.ERROR : Log.INFO, TAG,
                        m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }

            // alert() and confirm() as plain Albanian dialogs, without "The page at … says:"
            @Override
            public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton(R.string.ok, (d, w) -> result.confirm())
                        .setOnCancelListener(d -> result.confirm())
                        .show();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton(R.string.yes, (d, w) -> result.confirm())
                        .setNegativeButton(R.string.cancel, (d, w) -> result.cancel())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingChooser != null) pendingChooser.onReceiveValue(null);
                pendingChooser = callback;
                try {
                    chooserLauncher.launch(params.createIntent());
                } catch (ActivityNotFoundException e) {
                    pendingChooser = null;
                    return false;
                }
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");

        chooserLauncher = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), r -> {
            if (pendingChooser == null) return;
            pendingChooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r.getResultCode(), r.getData()));
            pendingChooser = null;
        });

        saveLauncher = registerForActivityResult(new ActivityResultContracts.CreateDocument("application/json"), uri -> {
            String text = pendingSaveText;
            pendingSaveText = null;
            if (uri == null || text == null) return;   // the user cancelled
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IllegalStateException("no output stream");
                out.write(text.getBytes(StandardCharsets.UTF_8));
                Toast.makeText(this, R.string.saved, Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Log.e(TAG, "saving the progress failed", e);
                Toast.makeText(this, R.string.save_failed, Toast.LENGTH_LONG).show();
            }
        });

        // Back: go back through the app's pages (#/…), leave the app at the first one.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (web.canGoBack()) {
                    web.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            web.loadUrl(START_URL);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("AndroidBridge");
            web.destroy();
        }
        super.onDestroy();
    }

    private void openOutside(Uri url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.no_browser, Toast.LENGTH_SHORT).show();
        }
    }

    /** Methods the page can call as window.AndroidBridge.… (they run on a WebView thread). */
    private final class Bridge {
        /** Prints what the page shows with its print CSS (the certificate), A4 landscape; also "Save as PDF". */
        @JavascriptInterface
        public void print(String jobName) {
            runOnUiThread(() -> {
                PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                String name = jobName == null || jobName.isEmpty() ? getString(R.string.app_name) : jobName;
                PrintDocumentAdapter inner = web.createPrintDocumentAdapter(name);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape())
                        .build();
                pm.print(name, new FinishNotifyingAdapter(inner), attrs);
            });
        }

        /** Asks where to save a text file (the progress export) and writes it there. */
        @JavascriptInterface
        public void saveFile(String fileName, String text) {
            runOnUiThread(() -> {
                pendingSaveText = text;
                saveLauncher.launch(fileName == null || fileName.isEmpty() ? "AL-Simulator-progresi.json" : fileName);
            });
        }
    }

    /** Passes everything to the WebView's adapter and tells the page when the print dialog is done. */
    private final class FinishNotifyingAdapter extends PrintDocumentAdapter {
        private final PrintDocumentAdapter inner;

        FinishNotifyingAdapter(PrintDocumentAdapter inner) {
            this.inner = inner;
        }

        @Override
        public void onStart() {
            inner.onStart();
        }

        @Override
        public void onLayout(PrintAttributes oldAttributes, PrintAttributes newAttributes, CancellationSignal cancel,
                             LayoutResultCallback callback, Bundle extras) {
            inner.onLayout(oldAttributes, newAttributes, cancel, callback, extras);
        }

        @Override
        public void onWrite(PageRange[] pages, ParcelFileDescriptor destination, CancellationSignal cancel,
                            WriteResultCallback callback) {
            inner.onWrite(pages, destination, cancel, callback);
        }

        @Override
        public void onFinish() {
            inner.onFinish();
            web.evaluateJavascript("window.alsimAfterPrint && window.alsimAfterPrint()", null);
        }
    }
}
