import SwiftUI

struct SettingsView: View {
    @State private var showingDeleteAlert = false
    
    var body: some View {
        NavigationView {
            List {
                Section {
                    Button("Delete Account", role: .destructive) {
                        showingDeleteAlert = true
                    }
                }
            }
            .navigationTitle("Settings")
            .alert("Are you sure?", isPresented: $showingDeleteAlert) {
                Button("Delete", role: .destructive) {
                    // Call deleteAccount
                }
            } message: {
                Text("This action cannot be undone.")
            }
        }
    }
}
