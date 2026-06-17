import SwiftUI
import AuthenticationServices

struct ContentView: View {
    @StateObject private var authManager = AuthenticationManager()
    @State private var selectedTab = 0
    
    var body: some View {
        Group {
            if authManager.isAuthenticated {
                TabView(selection: $selectedTab) {
                    MapView()
                        .tabItem {
                            Label("Explore", systemImage: "map")
                        }
                        .tag(0)
                    
                    MyBottlesView()
                        .tabItem {
                            Label("My Bottles", systemImage: "tray.full")
                        }
                        .tag(1)
                        
                    SettingsView()
                        .tabItem {
                            Label("Settings", systemImage: "gear")
                        }
                        .tag(2)
                }
            } else {
                VStack {
                    Text("Drift")
                        .font(.largeTitle)
                        .padding()
                    
                    SignInWithAppleButton(
                        onRequest: { request in
                            request.requestedScopes = [.fullName, .email]
                        },
                        onCompletion: { result in
                            switch result {
                            case .success:
                                authManager.handleSignInWithApple()
                            case .failure(let error):
                                print("Error: \(error)")
                            }
                        }
                    )
                    .signInWithAppleButtonStyle(.black)
                    .frame(width: 280, height: 45)
                }
            }
        }
        .environmentObject(authManager)
    }
}
