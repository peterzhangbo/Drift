import SwiftUI

struct Theme {
    // Deep blue and amber color scheme
    static let deepBlue = Color(red: 0.05, green: 0.1, blue: 0.2)
    static let amber = Color(red: 1.0, green: 0.75, blue: 0.0)
    static let darkBackground = Color(red: 0.02, green: 0.05, blue: 0.1)
    static let lightText = Color(red: 0.9, green: 0.9, blue: 0.95)
    static let mutedText = Color(red: 0.6, green: 0.6, blue: 0.7)
    
    // Typography
    static let titleFont = Font.system(size: 24, weight: .bold, design: .rounded)
    static let bodyFont = Font.system(size: 16, weight: .regular, design: .rounded)
    static let captionFont = Font.system(size: 12, weight: .medium, design: .rounded)
    
    // Spacing
    static let padding: CGFloat = 16
    static let cornerRadius: CGFloat = 12
}

struct EmptyStateView: View {
    let title: String
    let message: String
    let icon: String
    
    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: icon)
                .font(.system(size: 48))
                .foregroundColor(Theme.amber)
            
            Text(title)
                .font(Theme.titleFont)
                .foregroundColor(Theme.lightText)
            
            Text(message)
                .font(Theme.bodyFont)
                .foregroundColor(Theme.mutedText)
                .multilineTextAlignment(.center)
        }
        .padding(Theme.padding)
    }
}

struct PermissionDeniedView: View {
    let title: String
    let message: String
    let actionTitle: String
    let action: () -> Void
    
    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "location.slash")
                .font(.system(size: 48))
                .foregroundColor(.red)
            
            Text(title)
                .font(Theme.titleFont)
                .foregroundColor(Theme.lightText)
            
            Text(message)
                .font(Theme.bodyFont)
                .foregroundColor(Theme.mutedText)
                .multilineTextAlignment(.center)
            
            Button(action: action) {
                Text(actionTitle)
                    .font(Theme.bodyFont)
                    .foregroundColor(Theme.deepBlue)
                    .padding()
                    .background(Theme.amber)
                    .cornerRadius(Theme.cornerRadius)
            }
        }
        .padding(Theme.padding)
    }
}

struct LoadingView: View {
    let message: String
    
    var body: some View {
        VStack(spacing: 16) {
            ProgressView()
                .scaleEffect(1.5)
                .tint(Theme.amber)
            
            Text(message)
                .font(Theme.bodyFont)
                .foregroundColor(Theme.mutedText)
        }
        .padding(Theme.padding)
    }
}
