import SwiftUI
import MapKit

struct SkyMapView: View {
    @EnvironmentObject var container: DependencyContainer
    @EnvironmentObject var subscriptionManager: SubscriptionManager
    
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 40.7128, longitude: -74.0060), // NYC
        span: MKCoordinateSpan(latitudeDelta: 2.0, longitudeDelta: 2.0)
    )
    
    @State private var traffic: [TrafficAircraft] = []
    
    var body: some View {
        ZStack {
            Map(coordinateRegion: $region, annotationItems: traffic) { aircraft in
                MapAnnotation(coordinate: CLLocationCoordinate2D(latitude: aircraft.latitude, longitude: aircraft.longitude)) {
                    Image(systemName: "airplane")
                        .rotationEffect(.degrees(aircraft.heading - 90))
                        .foregroundColor(.blue)
                        .onTapGesture {
                            // Show details
                        }
                }
            }
            .edgesIgnoringSafeArea(.top)
            
            if !subscriptionManager.canUseGlobal3DMap {
                VStack {
                    Spacer()
                    UpgradePromoView(feature: "Global 3D Sky Map")
                        .padding()
                }
            }
        }
        .onAppear {
            // Load mock traffic
            // In real app, we'd use the TrafficDataProvider
            traffic = [
                TrafficAircraft(id: "1", callsign: "DL123", latitude: 40.7, longitude: -74.1, altitude: 10000, heading: 45, speed: 300),
                TrafficAircraft(id: "2", callsign: "UA456", latitude: 40.8, longitude: -73.9, altitude: 5000, heading: 220, speed: 250)
            ]
        }
    }
}
