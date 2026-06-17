import Foundation

struct Bottle: Identifiable, Codable {
    let id: String
    let author_id: String
    let content: String?
    let location: String
    let expires_at: String
    let status: String
    let created_at: String
    let distance: Double?
}

struct Comment: Identifiable, Codable {
    let id: String
    let bottle_id: String
    let author_id: String
    let content: String
    let status: String
    let created_at: String
}
