package com.thirtytwovisualisations.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.AssetFileDescriptor;
import android.content.res.Configuration;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
    private static final int REQUEST_OPEN_TREE = 3200;
    private static final String PREFS = "visualisations";
    private static final String PREF_TREE_URI = "treeUri";
    private static final String APP_ORIGIN = "https://visualisations.local";
    private static final String DEFAULT_DIRECTORY_NAME = "TVR Playlist";
    private static final String DEFAULT_TREE_DOCUMENT_ID = "primary:Download/TVR Playlist";
    private static final Map<String, String> AUDIO_MIME_TYPES = new HashMap<>();

    static {
        AUDIO_MIME_TYPES.put(".wav", "audio/wav");
        AUDIO_MIME_TYPES.put(".mp3", "audio/mpeg");
        AUDIO_MIME_TYPES.put(".m4a", "audio/mp4");
        AUDIO_MIME_TYPES.put(".aac", "audio/aac");
        AUDIO_MIME_TYPES.put(".flac", "audio/flac");
        AUDIO_MIME_TYPES.put(".ogg", "audio/ogg");
        AUDIO_MIME_TYPES.put(".opus", "audio/ogg");
    }

    private WebView webView;
    private SharedPreferences preferences;
    private MediaSession mediaSession;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);

        preferences = getSharedPreferences(PREFS, MODE_PRIVATE);
        setupMediaControls();
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccess(true);

        webView.setWebViewClient(new LocalWebViewClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidWaveDeck");
        setContentView(webView);
        enterImmersiveMode();
        webView.loadUrl(APP_ORIGIN + "/index.html");
    }

    private void setupMediaControls() {
        mediaSession = new MediaSession(this, "32Visualisations");
        mediaSession.setFlags(
            MediaSession.FLAG_HANDLES_MEDIA_BUTTONS
                | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS
        );
        mediaSession.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                dispatchMediaCommand("play");
            }

            @Override
            public void onPause() {
                dispatchMediaCommand("pause");
            }

            @Override
            public void onSkipToNext() {
                dispatchMediaCommand("next");
            }

            @Override
            public void onSkipToPrevious() {
                dispatchMediaCommand("previous");
            }
        });
        updateMediaSession("32 Visualisations", false);
    }

    private void dispatchMediaCommand(String command) {
        dispatchToWebView("window.waveDeckAndroidMediaCommand && window.waveDeckAndroidMediaCommand(" + JSONObject.quote(command) + ");");
    }

    private void dispatchToWebView(String script) {
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(script, null));
        }
    }

    private void updateMediaSession(String title, boolean playing) {
        if (mediaSession == null) {
            return;
        }

        mediaSession.setMetadata(new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, title == null || title.isEmpty() ? "32 Visualisations" : title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST, "32 Visualisations")
            .build());
        long actions = PlaybackState.ACTION_PLAY
            | PlaybackState.ACTION_PAUSE
            | PlaybackState.ACTION_SKIP_TO_NEXT
            | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
        mediaSession.setPlaybackState(new PlaybackState.Builder()
            .setActions(actions)
            .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f)
            .build());
        // Keep Play available on Bluetooth and lock-screen controls after a manual pause.
        mediaSession.setActive(true);
    }

    @Override
    protected void onDestroy() {
        if (mediaSession != null) {
            mediaSession.release();
        }
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enterImmersiveMode();
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        enterImmersiveMode();
    }

    private void enterImmersiveMode() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        );
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_OPEN_TREE || resultCode != RESULT_OK || data == null || data.getData() == null) {
            notifyFolderSelection(false);
            return;
        }

        Uri treeUri = data.getData();
        int flags = data.getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        getContentResolver().takePersistableUriPermission(treeUri, flags & Intent.FLAG_GRANT_READ_URI_PERMISSION);
        preferences.edit().putString(PREF_TREE_URI, treeUri.toString()).apply();
        notifyFolderSelection(true);
    }

    private void notifyFolderSelection(boolean selected) {
        String script = selected
            ? "window.waveDeckAndroidFolderSelected && window.waveDeckAndroidFolderSelected();"
            : "window.waveDeckAndroidFolderCancelled && window.waveDeckAndroidFolderCancelled();";
        webView.post(() -> webView.evaluateJavascript(script, null));
    }

    private JSONObject buildLibrary() throws JSONException {
        String storedTreeUri = preferences.getString(PREF_TREE_URI, "");
        JSONObject library = new JSONObject();
        library.put("directoryName", DEFAULT_DIRECTORY_NAME);
        JSONArray tracks = new JSONArray();
        library.put("tracks", tracks);

        if (storedTreeUri == null || storedTreeUri.isEmpty()) {
            return library;
        }

        Uri treeUri = Uri.parse(storedTreeUri);
        String rootDocumentId = DocumentsContract.getTreeDocumentId(treeUri);
        collectTracks(treeUri, rootDocumentId, "", tracks);
        return library;
    }

    private Uri defaultTreeUri() {
        return DocumentsContract.buildTreeDocumentUri("com.android.externalstorage.documents", DEFAULT_TREE_DOCUMENT_ID);
    }

    private void collectTracks(Uri treeUri, String documentId, String prefix, JSONArray tracks) throws JSONException {
        ContentResolver resolver = getContentResolver();
        Uri childrenUri = DocumentsContract.buildChildDocumentsUriUsingTree(treeUri, documentId);
        String[] projection = new String[] {
            DocumentsContract.Document.COLUMN_DOCUMENT_ID,
            DocumentsContract.Document.COLUMN_DISPLAY_NAME,
            DocumentsContract.Document.COLUMN_MIME_TYPE,
            DocumentsContract.Document.COLUMN_LAST_MODIFIED
        };

        try (Cursor cursor = resolver.query(childrenUri, projection, null, null, DocumentsContract.Document.COLUMN_DISPLAY_NAME)) {
            if (cursor == null) {
                return;
            }

            while (cursor.moveToNext()) {
                String childDocumentId = cursor.getString(0);
                String name = cursor.getString(1);
                String mimeType = cursor.getString(2);
                long lastModified = cursor.getLong(3);

                if (DocumentsContract.Document.MIME_TYPE_DIR.equals(mimeType)) {
                    collectTracks(treeUri, childDocumentId, prefix + name + "/", tracks);
                } else if (audioMimeTypeForName(name) != null) {
                    String audioMimeType = audioMimeTypeForName(name);
                    Uri audioUri = DocumentsContract.buildDocumentUriUsingTree(treeUri, childDocumentId);
                    JSONObject track = new JSONObject();
                    track.put("name", name);
                    track.put("relativePath", prefix + name);
                    track.put("lastModified", lastModified);
                    track.put("audioUrl", APP_ORIGIN + "/audio?uri=" + Uri.encode(audioUri.toString()) + "&mime=" + Uri.encode(audioMimeType));
                    track.put("mimeType", audioMimeType);
                    tracks.put(track);
                }
            }
        }
    }

    private String audioMimeTypeForName(String name) {
        if (name == null) {
            return null;
        }

        int dot = name.lastIndexOf('.');
        if (dot < 0) {
            return null;
        }

        return AUDIO_MIME_TYPES.get(name.substring(dot).toLowerCase());
    }

    private WebResourceResponse response(String mimeType, String encoding, InputStream stream) {
        return response(mimeType, encoding, 200, "OK", new HashMap<>(), stream);
    }

    private WebResourceResponse response(
        String mimeType,
        String encoding,
        int statusCode,
        String reasonPhrase,
        Map<String, String> extraHeaders,
        InputStream stream
    ) {
        Map<String, String> headers = new HashMap<>(extraHeaders);
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Accept-Ranges", "bytes");
        headers.put("Cache-Control", "no-store");
        return new WebResourceResponse(mimeType, encoding, statusCode, reasonPhrase, headers, stream);
    }

    private WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", new HashMap<>(), null);
    }

    private WebResourceResponse serveAudio(Uri audioUri, String rangeHeader, String mimeType) throws IOException {
        AssetFileDescriptor descriptor = getContentResolver().openAssetFileDescriptor(audioUri, "r");
        if (descriptor == null) {
            return notFound();
        }

        return serveAudioDescriptor(descriptor, rangeHeader, mimeType);
    }

    private WebResourceResponse serveAudioDescriptor(AssetFileDescriptor descriptor, String rangeHeader, String mimeType) throws IOException {
        long length = descriptor.getLength();
        long start = 0;
        long end = length > 0 ? length - 1 : -1;
        boolean partial = false;

        if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
            String requested = rangeHeader.substring("bytes=".length());
            String[] parts = requested.split("-", 2);
            try {
                start = parts[0].isEmpty() ? 0 : Long.parseLong(parts[0]);
                if (parts.length > 1 && !parts[1].isEmpty()) {
                    end = Long.parseLong(parts[1]);
                }
                partial = true;
            } catch (NumberFormatException error) {
                start = 0;
                end = length > 0 ? length - 1 : -1;
                partial = false;
            }
        }

        if (length > 0) {
            start = Math.max(0, Math.min(start, length - 1));
            end = end < 0 ? length - 1 : Math.max(start, Math.min(end, length - 1));
        }

        InputStream stream = descriptor.createInputStream();
        Map<String, String> headers = new HashMap<>();
        if (length > 0) {
            long contentLength = end - start + 1;
            headers.put("Content-Length", Long.toString(contentLength));
            if (partial) {
                headers.put("Content-Range", "bytes " + start + "-" + end + "/" + length);
            }
            // WebView seeks the supplied stream using the request's Range header.
            // Start at byte zero, bounded at the requested end, so WebView skips once.
            stream = new LimitedInputStream(stream, end + 1);
        }

        return response(
            mimeType != null ? mimeType : "audio/*",
            null,
            partial ? 206 : 200,
            partial ? "Partial Content" : "OK",
            headers,
            stream
        );
    }

    private class LocalWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!"visualisations.local".equals(uri.getHost())) {
                return super.shouldInterceptRequest(view, request);
            }

            try {
                String path = uri.getPath();
                if (path == null || "/".equals(path)) {
                    path = "/index.html";
                }

                if ("/audio".equals(path)) {
                    String audioUri = uri.getQueryParameter("uri");
                    if (audioUri == null || audioUri.isEmpty()) {
                        return notFound();
                    }
                    String rangeHeader = request.getRequestHeaders().get("Range");
                    return serveAudio(Uri.parse(audioUri), rangeHeader, uri.getQueryParameter("mime"));
                }

                String assetPath = "www" + path;
                String mimeType = "text/plain";
                if (assetPath.endsWith(".html")) {
                    mimeType = "text/html";
                } else if (assetPath.endsWith(".css")) {
                    mimeType = "text/css";
                } else if (assetPath.endsWith(".js")) {
                    mimeType = "text/javascript";
                }
                return response(mimeType, "UTF-8", getAssets().open(assetPath));
            } catch (FileNotFoundException error) {
                return notFound();
            } catch (IOException error) {
                android.util.Log.w("32VAudio", "Local resource failed: " + uri.getPath(), error);
                return notFound();
            }
        }
    }

    private static class LimitedInputStream extends InputStream {
        private final InputStream source;
        private long remaining;

        LimitedInputStream(InputStream source, long remaining) {
            this.source = source;
            this.remaining = remaining;
        }

        @Override
        public int available() throws IOException {
            return (int) Math.min(remaining, source.available());
        }

        @Override
        public long skip(long count) throws IOException {
            long skipped = source.skip(Math.max(0, Math.min(count, remaining)));
            remaining -= skipped;
            return skipped;
        }

        @Override
        public int read() throws IOException {
            if (remaining <= 0) {
                return -1;
            }
            int value = source.read();
            if (value >= 0) {
                remaining -= 1;
            }
            return value;
        }

        @Override
        public int read(byte[] buffer, int offset, int length) throws IOException {
            if (remaining <= 0) {
                return -1;
            }
            int requested = (int) Math.min(length, remaining);
            int count = source.read(buffer, offset, requested);
            if (count > 0) {
                remaining -= count;
            }
            return count;
        }

        @Override
        public void close() throws IOException {
            source.close();
        }
    }

    public class AndroidBridge {
        @JavascriptInterface
        public void updateMediaSession(String title, boolean playing) {
            MainActivity.this.updateMediaSession(title, playing);
        }

        @JavascriptInterface
        public String getLibrary() {
            try {
                return buildLibrary().toString();
            } catch (Exception error) {
                return "{\"directoryName\":\"TVR Playlist\",\"tracks\":[],\"error\":\"Android library could not be read.\"}";
            }
        }

        @JavascriptInterface
        public void chooseFolder() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    intent.addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                    intent.putExtra(DocumentsContract.EXTRA_INITIAL_URI, defaultTreeUri());
                    startActivityForResult(intent, REQUEST_OPEN_TREE);
                } catch (ActivityNotFoundException error) {
                    notifyFolderSelection(false);
                }
            });
        }
    }
}
