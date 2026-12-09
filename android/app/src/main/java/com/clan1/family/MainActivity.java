package com.clan1.family;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import androidx.activity.EdgeToEdge;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.Executors;

public class MainActivity extends BridgeActivity {

    @CapacitorPlugin(name = "ApkUpdater")
    public static class ApkUpdaterPlugin extends Plugin {
        @PluginMethod
        public void fetchManifest(PluginCall call) {
            String targetUrl = call.getString("url");
            if (targetUrl == null || targetUrl.isEmpty()) {
                call.reject("Missing URL");
                return;
            }
            Executors.newSingleThreadExecutor().execute(() -> {
                HttpURLConnection conn = null;
                try {
                    URL u = new URL(targetUrl);
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setConnectTimeout(10000);
                    conn.setReadTimeout(10000);
                    conn.setRequestProperty("Accept", "application/json");
                    conn.setRequestProperty("User-Agent", "Clan1-Android");
                    int code = conn.getResponseCode();
                    if (code < 200 || code >= 300) {
                        call.reject("HTTP " + code);
                        return;
                    }
                    StringBuilder sb = new StringBuilder();
                    try (java.io.BufferedReader br = new java.io.BufferedReader(
                            new java.io.InputStreamReader(conn.getInputStream()))) {
                        String line;
                        while ((line = br.readLine()) != null) {
                            sb.append(line);
                        }
                    }
                    JSObject res = new JSObject();
                    res.put("body", sb.toString());
                    call.resolve(res);
                } catch (Exception e) {
                    call.reject("Fetch failed: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }

        @PluginMethod
        public void downloadAndInstall(PluginCall call) {
            String apkUrl = call.getString("url");
            if (apkUrl == null || apkUrl.isEmpty()) {
                call.reject("Missing APK URL");
                return;
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                    && !getContext().getPackageManager().canRequestPackageInstalls()) {
                Intent permIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                permIntent.setData(Uri.parse("package:" + getContext().getPackageName()));
                permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(permIntent);
                JSObject res = new JSObject();
                res.put("status", "permission_required");
                call.resolve(res);
                return;
            }

            Executors.newSingleThreadExecutor().execute(() -> {
                HttpURLConnection conn = null;
                try {
                    String currentUrl = apkUrl;
                    int redirects = 0;
                    while (redirects < 6) {
                        URL u = new URL(currentUrl);
                        conn = (HttpURLConnection) u.openConnection();
                        conn.setInstanceFollowRedirects(false);
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        int code = conn.getResponseCode();
                        if (code == HttpURLConnection.HTTP_MOVED_TEMP
                                || code == HttpURLConnection.HTTP_MOVED_PERM
                                || code == 307
                                || code == 308) {
                            String next = conn.getHeaderField("Location");
                            conn.disconnect();
                            if (next == null || next.isEmpty()) break;
                            currentUrl = next;
                            redirects++;
                            continue;
                        }
                        break;
                    }

                    if (conn == null) {
                        call.reject("Failed to open connection");
                        return;
                    }
                    int finalCode = conn.getResponseCode();
                    if (finalCode < 200 || finalCode >= 300) {
                        call.reject("Download HTTP error: " + finalCode);
                        return;
                    }

                    int totalBytes = conn.getContentLength();
                    File outFile = new File(getContext().getCacheDir(), "clan1-update.apk");
                    try (InputStream in = conn.getInputStream();
                         FileOutputStream out = new FileOutputStream(outFile)) {
                        byte[] buf = new byte[8192];
                        long downloaded = 0;
                        int lastPct = -1;
                        int read;
                        while ((read = in.read(buf)) != -1) {
                            out.write(buf, 0, read);
                            downloaded += read;
                            if (totalBytes > 0) {
                                int pct = (int) ((downloaded * 100L) / totalBytes);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    JSObject prog = new JSObject();
                                    prog.put("progress", pct);
                                    notifyListeners("downloadProgress", prog);
                                }
                            }
                        }
                        out.flush();
                    }

                    if (!outFile.exists() || outFile.length() < 100000) {
                        call.reject("Downloaded file is invalid or incomplete");
                        return;
                    }

                    Uri apkUri = FileProvider.getUriForFile(
                            getContext(),
                            getContext().getPackageName() + ".fileprovider",
                            outFile
                    );
                    Intent installIntent = new Intent(Intent.ACTION_INSTALL_PACKAGE);
                    installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                    installIntent.putExtra(Intent.EXTRA_NOT_UNKNOWN_SOURCE, true);
                    installIntent.putExtra(Intent.EXTRA_RETURN_RESULT, true);
                    installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    getContext().startActivity(installIntent);

                    JSObject res = new JSObject();
                    res.put("status", "installing");
                    call.resolve(res);
                } catch (Exception e) {
                    call.reject("Download failed: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }
    }

    @CapacitorPlugin(name = "NotifyPlugin")
    public static class NotifyPlugin extends Plugin {
        private static final String CHANNEL_ID = "clan1_messages";

        private void ensureChannel() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationManager nm = getContext().getSystemService(NotificationManager.class);
                if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                    NotificationChannel ch = new NotificationChannel(
                            CHANNEL_ID,
                            "Family Messages",
                            NotificationManager.IMPORTANCE_HIGH
                    );
                    ch.setDescription("Real-time direct messages and circle alerts");
                    nm.createNotificationChannel(ch);
                }
            }
        }

        @PluginMethod
        public void requestPermission(PluginCall call) {
            ensureChannel();
            if (Build.VERSION.SDK_INT >= 33) {
                if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
                    ActivityCompat.requestPermissions(
                            getActivity(),
                            new String[]{Manifest.permission.POST_NOTIFICATIONS},
                            1001
                    );
                }
            }
            call.resolve();
        }

        @PluginMethod
        public void showNotification(PluginCall call) {
            ensureChannel();
            if (Build.VERSION.SDK_INT >= 33
                    && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                call.resolve();
                return;
            }
            String title = call.getString("title", "Clan1 Message");
            String body = call.getString("body", "New family message");

            Intent intent = new Intent(getContext(), MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(
                    getContext(),
                    (int) (System.currentTimeMillis() & 0xffff),
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            NotificationCompat.Builder builder = new NotificationCompat.Builder(getContext(), CHANNEL_ID)
                    .setSmallIcon(getContext().getApplicationInfo().icon)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(pi);

            NotificationManager nm = getContext().getSystemService(NotificationManager.class);
            if (nm != null) {
                nm.notify((int) (System.currentTimeMillis() & 0x7fffffff), builder.build());
            }
            call.resolve();
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkUpdaterPlugin.class);
        registerPlugin(NotifyPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(true);
            controller.setAppearanceLightNavigationBars(true);
        }
    }
}
