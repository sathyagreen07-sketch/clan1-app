package com.clan1.family.crypto

import android.util.Base64
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * Native Kotlin AES-256-GCM encryption/decryption matching the Web & Swift E2EE protocol (`E2EE:v1:`).
 */
object Clan1E2EECrypto {
    private const val PREFIX = "E2EE:v1:"
    private val rng = SecureRandom()

    private fun deriveKey(circleId: String): SecretKeySpec {
        val factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
        val spec = PBEKeySpec(
            "clan1-e2ee-key:$circleId".toCharArray(),
            "clan1-salt-$circleId".toByteArray(Charsets.UTF_8),
            10_000,
            256
        )
        val keyBytes = factory.generateSecret(spec).encoded
        return SecretKeySpec(keyBytes, "AES")
    }

    fun encrypt(plainText: String, circleId: String): String {
        if (plainText.isEmpty() || plainText.startsWith(PREFIX)) return plainText
        return try {
            val iv = ByteArray(12).also { rng.nextBytes(it) }
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, deriveKey(circleId), GCMParameterSpec(128, iv))
            val encrypted = cipher.doFinal(plainText.toByteArray(Charsets.UTF_8))
            val ivB64 = Base64.encodeToString(iv, Base64.NO_WRAP)
            val cipherB64 = Base64.encodeToString(encrypted, Base64.NO_WRAP)
            "$PREFIX$ivB64:$cipherB64"
        } catch (_: Exception) {
            plainText
        }
    }

    fun decrypt(payload: String, circleId: String): String {
        if (!payload.startsWith(PREFIX)) return payload
        return try {
            val parts = payload.removePrefix(PREFIX).split(":", limit = 2)
            if (parts.size != 2) return payload
            val iv = Base64.decode(parts[0], Base64.DEFAULT)
            val cipherBytes = Base64.decode(parts[1], Base64.DEFAULT)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, deriveKey(circleId), GCMParameterSpec(128, iv))
            String(cipher.doFinal(cipherBytes), Charsets.UTF_8)
        } catch (_: Exception) {
            "[Encrypted message]"
        }
    }
}
