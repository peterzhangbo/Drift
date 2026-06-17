import SwiftUI

struct CreateBottleView: View {
    @ObservedObject var locationManager: LocationManager
    @State private var content: String = ""
    @State private var duration: String = "30d"
    @State private var isPosting = false
    @State private var showError = false
    @Environment(\.presentationMode) var presentationMode
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Message")) {
                    TextEditor(text: $content)
                        .frame(height: 150)
                    
                    if !ProfanityFilter.isClean(content) {
                        Text("Inappropriate content detected").foregroundColor(.red).font(.caption)
                    }
                    
                    Text("\(content.count)/200").foregroundColor(content.count > 200 ? .red : .gray)
                }
                
                Section {
                    Button("Drop Bottle") {
                        dropBottle()
                    }
                    .disabled(content.isEmpty || content.count > 200 || !ProfanityFilter.isClean(content))
                }
            }
            .navigationTitle("New Bottle")
        }
    }
    
    private func dropBottle() {
        guard let loc = locationManager.location else { return }
        isPosting = true
        APIService.shared.createBottle(content: content, latitude: loc.coordinate.latitude, longitude: loc.coordinate.longitude, duration: duration) { result in
            DispatchQueue.main.async {
                isPosting = false
                if case .success = result { presentationMode.wrappedValue.dismiss() }
                else { showError = true }
            }
        }
    }
}
