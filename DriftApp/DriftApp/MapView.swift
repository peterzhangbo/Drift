import SwiftUI
import MapKit

struct MapView: View {
    @StateObject private var locationManager = LocationManager()
    @State private var bottles: [Bottle] = []
    @State private var selectedBottle: Bottle?
    @State private var showingBottleDetail = false
    @State private var showingCreateBottle = false
    @State private var isLoading = false
    @State private var errorMessage: String?
    
    var body: some View {
        ZStack {
            Theme.darkBackground.ignoresSafeArea()
            
            if locationManager.authorizationStatus == .denied {
                PermissionDeniedView(
                    title: "Location Access Denied",
                    message: "Drift needs your location to find nearby bottles.",
                    actionTitle: "Open Settings"
                ) {
                    if let url = URL(string: UIApplication.openSettingsURLString) {
                        UIApplication.shared.open(url)
                    }
                }
            } else if isLoading {
                LoadingView(message: "Finding bottles nearby...")
            } else if bottles.isEmpty {
                EmptyStateView(
                    title: "No Bottles Found",
                    message: "There are no bottles within 2km of your location.",
                    icon: "mappin.slash"
                )
            } else {
                Map(position: .constant(.userLocation(fallback: .automatic))) {
                    UserAnnotation()
                    
                    ForEach(bottles) { bottle in
                        Annotation("Bottle", coordinate: CLLocationCoordinate2D(
                            latitude: parseLatitude(from: bottle.location),
                            longitude: parseLongitude(from: bottle.location)
                        )) {
                            Image(systemName: "mappin.circle.fill")
                                .foregroundColor(Theme.amber)
                                .font(.title)
                                .onTapGesture {
                                    selectedBottle = bottle
                                    showingBottleDetail = true
                                }
                        }
                    }
                }
                .mapStyle(.standard(elevation: .realistic))
                .ignoresSafeArea()
            }
            
            VStack {
                Spacer()
                
                HStack {
                    Spacer()
                    
                    Button(action: {
                        showingCreateBottle = true
                    }) {
                        Image(systemName: "plus")
                            .font(.title2)
                            .padding()
                            .background(Theme.amber)
                            .foregroundColor(Theme.deepBlue)
                            .clipShape(Circle())
                            .shadow(color: .black.opacity(0.3), radius: 4, x: 0, y: 2)
                    }
                    .padding()
                }
            }
        }
        .onAppear {
            locationManager.requestLocation()
        }
        .onChange(of: locationManager.location) { newLocation in
            if let location = newLocation {
                loadNearbyBottles(latitude: location.coordinate.latitude, longitude: location.coordinate.longitude)
            }
        }
        .sheet(isPresented: $showingBottleDetail) {
            if let bottle = selectedBottle {
                BottleDetailView(bottle: bottle, locationManager: locationManager)
            }
        }
        .sheet(isPresented: $showingCreateBottle) {
            CreateBottleView(locationManager: locationManager)
        }
        .alert("Error", isPresented: .constant(errorMessage != nil)) {
            Button("OK") { errorMessage = nil }
        } message: {
            Text(errorMessage ?? "")
        }
    }
    
    private func loadNearbyBottles(latitude: Double, longitude: Double) {
        isLoading = true
        errorMessage = nil
        
        APIService.shared.getNearbyBottles(latitude: latitude, longitude: longitude) { result in
            DispatchQueue.main.async {
                isLoading = false
                switch result {
                case .success(let fetchedBottles):
                    self.bottles = fetchedBottles
                case .failure(let error):
                    self.errorMessage = "Failed to load bottles: \(error.localizedDescription)"
                }
            }
        }
    }
    
    private func parseLatitude(from locationString: String) -> Double {
        let components = locationString.replacingOccurrences(of: "POINT(", with: "").replacingOccurrences(of: ")", with: "").split(separator: " ")
        return Double(components[1]) ?? 0.0
    }
    
    private func parseLongitude(from locationString: String) -> Double {
        let components = locationString.replacingOccurrences(of: "POINT(", with: "").replacingOccurrences(of: ")", with: "").split(separator: " ")
        return Double(components[0]) ?? 0.0
    }
}

#Preview {
    MapView()
}
