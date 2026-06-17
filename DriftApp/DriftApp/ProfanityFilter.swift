import Foundation

struct ProfanityFilter {
    // Simple word list for demo
    private static let bannedWords: Set<String> = ["badword", "spam", "test123"] 
    
    static func isClean(_ text: String) -> Bool {
        let words = text.lowercased().split(separator: " ").map(String.init)
        return !words.contains(where: { bannedWords.contains($0) })
    }
}
