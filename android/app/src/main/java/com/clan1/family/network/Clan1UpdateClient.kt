package com.clan1.family.network

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.clan1.family.model.UpdateCheckResult
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

object Clan1UpdateClient {
    const val LOCAL_VERSION_CODE = 22
    const val LOCAL_VERSION_NAME = "2.16"

    private const val FALLBACK_MANIFEST =
        "https://raw.githubusercontent.com/sathyagreen07-sketch/clan1-app/main/frontend/public/version.json"
    private const val DEFAULT_APK_URL =
        "https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v2.16.0/Clan1-Android-v2.16.apk"

    suspend fun checkForUpdate(vercelServerUrl: String): UpdateCheckResult = withContext(Dispatchers.IO) {
        val cleanServer = vercelServerUrl.trim().trimEnd('/')
        if (cleanServer.startsWith("http")) {
            val endpoint = "$cleanServer/api/update?platform=android&versionCode=$LOCAL_VERSION_CODE&version=${
                URLEncoder.encode(LOCAL_VERSION_NAME, "UTF-8")
            }&t=${System.currentTimeMillis()}"
            val result = fetchJson(endpoint)
            if (result != null) {
                val remoteCode = result.optInt("versionCode", LOCAL_VERSION_CODE)
                val remoteName = result.optString("versionName", LOCAL_VERSION_NAME)
                val dl = result.optString("downloadUrl", result.optString("apkUrl", DEFAULT_APK_URL))
                val notes = result.optString("releaseNotes", "A newer Clan1 Android APK is ready.")
                val hasUpdate = result.optBoolean("hasUpdate", remoteCode > LOCAL_VERSION_CODE)
                return@withContext UpdateCheckResult(
                    hasUpdate = hasUpdate,
                    localVersion = LOCAL_VERSION_NAME,
                    localBuild = LOCAL_VERSION_CODE,
                    remoteVersion = remoteName,
                    remoteBuild = remoteCode,
                    downloadUrl = dl,
                    releaseNotes = notes
                )
            }
        }

        val fallback = fetchJson("$FALLBACK_MANIFEST?t=${System.currentTimeMillis()}")
        if (fallback != null) {
            val remoteCode = fallback.optInt("versionCode", LOCAL_VERSION_CODE)
            val remoteName = fallback.optString("versionName", LOCAL_VERSION_NAME)
            val dl = fallback.optString("apkUrl", DEFAULT_APK_URL)
            val notes = fallback.optString("releaseNotes", "Clan1 Android update ready.")
            return@withContext UpdateCheckResult(
                hasUpdate = remoteCode > LOCAL_VERSION_CODE || remoteName != LOCAL_VERSION_NAME,
                localVersion = LOCAL_VERSION_NAME,
                localBuild = LOCAL_VERSION_CODE,
                remoteVersion = remoteName,
                remoteBuild = remoteCode,
                downloadUrl = dl,
                releaseNotes = notes
            )
        }

        UpdateCheckResult(
            hasUpdate = false,
            localVersion = LOCAL_VERSION_NAME,
            localBuild = LOCAL_VERSION_CODE,
            error = "Unable to reach Vercel update backend or GitHub manifest."
        )
    }

    private fun fetchJson(targetUrl: String): JSONObject? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(targetUrl).openConnection() as HttpURLConnection).apply {
                connectTimeout = 10_000
                readTimeout = 10_000
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "Clan1-Kotlin-Android")
            }
            if (conn.responseCode in 200..299) {
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                JSONObject(text)
            } else {
                null
            }
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    suspend fun downloadAndInstallApk(
        context: Context,
        apkUrl: String,
        onProgress: (Int) -> Unit
    ): String = withContext(Dispatchers.IO) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !context.packageManager.canRequestPackageInstalls()
        ) {
            val permIntent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES).apply {
                data = Uri.parse("package:${context.packageName}")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(permIntent)
            return@withContext "permission_required"
        }

        var conn: HttpURLConnection? = null
        try {
            var currentUrl = apkUrl.ifBlank { DEFAULT_APK_URL }
            repeat(6) {
                val u = URL(currentUrl)
                val c = (u.openConnection() as HttpURLConnection).apply {
                    instanceFollowRedirects = false
                    connectTimeout = 15_000
                    readTimeout = 30_000
                }
                val code = c.responseCode
                if (code == HttpURLConnection.HTTP_MOVED_TEMP ||
                    code == HttpURLConnection.HTTP_MOVED_PERM ||
                    code == 307 || code == 308
                ) {
                    val next = c.getHeaderField("Location")
                    c.disconnect()
                    if (next.isNullOrBlank()) return@repeat
                    currentUrl = next
                } else {
                    conn = c
                    return@repeat
                }
            }

            val activeConn = conn ?: return@withContext "error"
            if (activeConn.responseCode !in 200..299) return@withContext "error"

            val totalBytes = activeConn.contentLength
            val outFile = File(context.cacheDir, "clan1-update.apk")
            activeConn.inputStream.use { input ->
                FileOutputStream(outFile).use { output ->
                    val buf = ByteArray(8192)
                    var downloaded = 0L
                    var lastPct = -1
                    while (true) {
                        val read = input.read(buf)
                        if (read == -1) break
                        output.write(buf, 0, read)
                        downloaded += read
                        if (totalBytes > 0) {
                            val pct = ((downloaded * 100L) / totalBytes).toInt()
                            if (pct != lastPct) {
                                lastPct = pct
                                withContext(Dispatchers.Main) { onProgress(pct) }
                            }
                        }
                    }
                    output.flush()
                }
            }

            if (!outFile.exists() || outFile.length() < 100_000) return@withContext "error"

            val apkUri = FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                outFile
            )
            val installIntent = Intent(Intent.ACTION_INSTALL_PACKAGE).apply {
                setDataAndType(apkUri, "application/vnd.android.package-archive")
                putExtra(Intent.EXTRA_NOT_UNKNOWN_SOURCE, true)
                putExtra(Intent.EXTRA_RETURN_RESULT, true)
                addFlags(
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP
                )
            }
            context.startActivity(installIntent)
            "installing"
        } catch (_: Exception) {
            "error"
        } finally {
            conn?.disconnect()
        }
    }
}
