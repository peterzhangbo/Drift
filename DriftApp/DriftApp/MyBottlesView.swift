import SwiftUI

struct MyBottlesView: View {
    @State private var bottles: [Bottle] = []
    @State private var isLoading = true
    
    var body: some View {
        NavigationView {
            Group {
                if isLoading {
                    ProgressView("Loading...")
                } else if bottles.isEmpty {
                    Text("No bottles yet")
                } else {
                    List(bottles) { bottle in
                        VStack(alignment: .leading) {
                            Text(bottle.content ?? "No content")
                                .lineLimit(1)
                            Text(bottle.status)
                                .font(.caption)
                                .foregroundColor(.gray)
                        }
                    }
                }
            }
            .navigationTitle("My Bottles")
            .onAppear(perform: loadBottles)
        }
    }
    
    private func loadBottles() {
        APIService.shared.getMyBottles { result in
            DispatchQueue.main.async {
                isLoading = false
                if case .success(let b) = result { bottles = b }
            }
        }
    }
}
