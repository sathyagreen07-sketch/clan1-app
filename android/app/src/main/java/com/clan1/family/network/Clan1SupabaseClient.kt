package com.clan1.family.network

import com.clan1.family.crypto.Clan1E2EECrypto
import com.clan1.family.model.ClanMessage
import com.clan1.family.model.Person
import com.clan1.family.model.TimelineEvent
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

object Clan1SupabaseClient {
    suspend fun fetchPeople(url: String, anonKey: String): List<Person> = withContext(Dispatchers.IO) {
        val arr = getArray(url, anonKey, "people?select=*&order=generation.asc") ?: return@withContext emptyList()
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                add(
                    Person(
                        id = obj.optString("id"),
                        name = obj.optString("name", "Member"),
                        username = obj.optString("username").ifBlank { null },
                        isVerified = obj.optBoolean("isVerified", true),
                        isPlaceholder = obj.optBoolean("isPlaceholder", false),
                        gender = obj.optString("gender", "M"),
                        birthYear = obj.optInt("birthYear", 1995),
                        generation = obj.optInt("generation", 2),
                        birthOrder = if (obj.has("birthOrder") && !obj.isNull("birthOrder")) obj.optInt("birthOrder") else null,
                        roleLabel = obj.optString("roleLabel", "Family"),
                        relationToCurrentUser = obj.optString("relationToCurrentUser", "Family"),
                        city = obj.optString("city", "Chennai"),
                        country = obj.optString("country", "India"),
                        initials = obj.optString("initials", "C1"),
                        bio = obj.optString("bio", ""),
                        occupation = obj.optString("occupation", "")
                    )
                )
            }
        }
    }

    suspend fun fetchEvents(url: String, anonKey: String): List<TimelineEvent> = withContext(Dispatchers.IO) {
        val arr = getArray(url, anonKey, "timeline_events?select=*&order=year.asc") ?: return@withContext emptyList()
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                add(
                    TimelineEvent(
                        id = obj.optString("id"),
                        title = obj.optString("title"),
                        date = obj.optString("date"),
                        year = obj.optInt("year", 2026),
                        category = obj.optString("category", "milestone"),
                        description = obj.optString("description", ""),
                        place = obj.optString("place", "India")
                    )
                )
            }
        }
    }

    suspend fun upsertMessage(url: String, anonKey: String, message: ClanMessage) = withContext(Dispatchers.IO) {
        val payload = JSONObject().apply {
            put("id", message.id)
            put("circleId", message.circleId)
            put("senderId", message.senderId)
            put("text", Clan1E2EECrypto.encrypt(message.text, message.circleId))
            put("timestamp", message.timestamp)
        }
        postJson(url, anonKey, "messages", payload)
    }

    private fun getArray(baseUrl: String, anonKey: String, path: String): JSONArray? {
        val clean = baseUrl.trim().trimEnd('/')
        if (!clean.startsWith("http") || anonKey.isBlank()) return null
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL("$clean/rest/v1/$path").openConnection() as HttpURLConnection).apply {
                connectTimeout = 8_000
                readTimeout = 8_000
                setRequestProperty("apikey", anonKey)
                setRequestProperty("Authorization", "Bearer $anonKey")
                setRequestProperty("Accept", "application/json")
            }
            if (conn.responseCode in 200..299) {
                JSONArray(conn.inputStream.bufferedReader().use { it.readText() })
            } else {
                null
            }
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    private fun postJson(baseUrl: String, anonKey: String, table: String, body: JSONObject) {
        val clean = baseUrl.trim().trimEnd('/')
        if (!clean.startsWith("http") || anonKey.isBlank()) return
        var conn: HttpURLConnection? = null
        try {
            conn = (URL("$clean/rest/v1/$table").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 8_000
                readTimeout = 8_000
                setRequestProperty("apikey", anonKey)
                setRequestProperty("Authorization", "Bearer $anonKey")
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Prefer", "resolution=merge-duplicates")
            }
            conn.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            conn.responseCode
        } catch (_: Exception) {
            // Keep offline optimistic data
        } finally {
            conn?.disconnect()
        }
    }
}
