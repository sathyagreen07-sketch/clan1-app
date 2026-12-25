import CryptoKit
import Foundation

/// Native Apple CryptoKit AES-256-GCM encryption/decryption for Clan1 private messages.
public enum Clan1E2EECrypto {
    private static let prefix = "E2EE:v1:"

    private static func deriveKey(circleId: String) -> SymmetricKey {
        let material = Data("clan1-e2ee-key:\(circleId)".utf8)
        let digest = SHA256.hash(data: material)
        return SymmetricKey(data: digest)
    }

    public static func encrypt(_ plainText: String, circleId: String) -> String {
        guard !plainText.isEmpty, !plainText.hasPrefix(prefix) else { return plainText }
        do {
            let key = deriveKey(circleId: circleId)
            let sealed = try AES.GCM.seal(Data(plainText.utf8), using: key)
            let nonceB64 = sealed.nonce.withUnsafeBytes { Data($0).base64EncodedString() }
            let combined = sealed.ciphertext + sealed.tag
            return "\(prefix)\(nonceB64):\(combined.base64EncodedString())"
        } catch {
            return plainText
        }
    }

    public static func decrypt(_ payload: String, circleId: String) -> String {
        guard payload.hasPrefix(prefix) else { return payload }
        let rest = String(payload.dropFirst(prefix.count))
        let parts = rest.split(separator: ":", maxSplits: 1)
        guard parts.count == 2,
              let ivData = Data(base64Encoded: String(parts[0])),
              let cipherAndTag = Data(base64Encoded: String(parts[1])),
              cipherAndTag.count > 16 else {
            return payload
        }
        do {
            let key = deriveKey(circleId: circleId)
            let nonce = try AES.GCM.Nonce(data: ivData)
            let ciphertext = cipherAndTag.prefix(cipherAndTag.count - 16)
            let tag = cipherAndTag.suffix(16)
            let box = try AES.GCM.SealedBox(nonce: nonce, ciphertext: ciphertext, tag: tag)
            let plainData = try AES.GCM.open(box, using: key)
            return String(data: plainData, encoding: .utf8) ?? "[Encrypted message]"
        } catch {
            return "[Encrypted message]"
        }
    }
}

/// Lightweight pure-Swift Supabase PostgREST client for Apple devices.
public actor Clan1SupabaseClient {
    public struct Config: Sendable {
        public let url: String
        public let anonKey: String

        public var isConfigured: Bool {
            url.hasPrefix("http") && !anonKey.isEmpty && !url.contains("your-project-id")
        }
    }

    public static func resolveConfig() -> Config {
        let defaults = UserDefaults.standard
        let udUrl = defaults.string(forKey: "clan1_supabase_url") ?? ""
        let udKey = defaults.string(forKey: "clan1_supabase_anon_key") ?? ""
        let plistUrl = Bundle.main.object(forInfoDictionaryKey: "CLAN1_SUPABASE_URL") as? String ?? ""
        let plistKey = Bundle.main.object(forInfoDictionaryKey: "CLAN1_SUPABASE_ANON_KEY") as? String ?? ""
        let envUrl = ProcessInfo.processInfo.environment["CLAN1_SUPABASE_URL"] ?? ""
        let envKey = ProcessInfo.processInfo.environment["CLAN1_SUPABASE_ANON_KEY"] ?? ""

        let url = [udUrl, plistUrl, envUrl].first { !$0.isEmpty } ?? ""
        let key = [udKey, plistKey, envKey].first { !$0.isEmpty } ?? ""
        return Config(url: url.trimmingCharacters(in: CharacterSet(charactersIn: "/")), anonKey: key)
    }

    public func fetchTable<T: Decodable>(_ table: String, query: String = "select=*") async throws -> [T] {
        let cfg = Self.resolveConfig()
        guard cfg.isConfigured,
              let endpoint = URL(string: "\(cfg.url)/rest/v1/\(table)?\(query)") else {
            return []
        }

        var request = URLRequest(url: endpoint)
        request.httpMethod = "GET"
        request.setValue(cfg.anonKey, forHTTPHeaderField: "apikey")
        request.setValue("Bearer \(cfg.anonKey)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Accept")

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            return []
        }
        return try JSONDecoder().decode([T].self, from: data)
    }

    public func upsertRow<T: Encodable>(_ table: String, row: T) async {
        let cfg = Self.resolveConfig()
        guard cfg.isConfigured,
              let endpoint = URL(string: "\(cfg.url)/rest/v1/\(table)") else {
            return
        }
        do {
            var request = URLRequest(url: endpoint)
            request.httpMethod = "POST"
            request.setValue(cfg.anonKey, forHTTPHeaderField: "apikey")
            request.setValue("Bearer \(cfg.anonKey)", forHTTPHeaderField: "Authorization")
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.setValue("resolution=merge-duplicates", forHTTPHeaderField: "Prefer")
            request.httpBody = try JSONEncoder().encode(row)
            _ = try await URLSession.shared.data(for: request)
        } catch {
            // Silently keep local optimistic state when offline
        }
    }
}
