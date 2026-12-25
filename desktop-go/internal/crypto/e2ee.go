package crypto

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"io"
	"strings"
)

const prefix = "E2EE:v1:"

func deriveKey(circleID string) []byte {
	sum := sha256.Sum256([]byte("clan1-e2ee-key:" + circleID))
	return sum[:]
}

func Encrypt(plainText, circleID string) string {
	if plainText == "" || strings.HasPrefix(plainText, prefix) {
		return plainText
	}
	block, err := aes.NewCipher(deriveKey(circleID))
	if err != nil {
		return plainText
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return plainText
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return plainText
	}
	sealed := gcm.Seal(nil, nonce, []byte(plainText), nil)
	return prefix + base64.StdEncoding.EncodeToString(nonce) + ":" + base64.StdEncoding.EncodeToString(sealed)
}

func Decrypt(payload, circleID string) string {
	if !strings.HasPrefix(payload, prefix) {
		return payload
	}
	rest := strings.TrimPrefix(payload, prefix)
	parts := strings.SplitN(rest, ":", 2)
	if len(parts) != 2 {
		return payload
	}
	nonce, err := base64.StdEncoding.DecodeString(parts[0])
	if err != nil {
		return "[Encrypted message]"
	}
	ciphertext, err := base64.StdEncoding.DecodeString(parts[1])
	if err != nil {
		return "[Encrypted message]"
	}
	block, err := aes.NewCipher(deriveKey(circleID))
	if err != nil {
		return "[Encrypted message]"
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "[Encrypted message]"
	}
	plain, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return "[Encrypted message]"
	}
	return string(plain)
}
