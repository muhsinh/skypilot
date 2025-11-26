import SwiftUI

@main
struct FlightykApp: App {
    @StateObject private var container = DependencyContainer()
    
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(container)
                .environmentObject(container.subscriptionManager)
        }
    }
}

struct ContentView: View {
    @EnvironmentObject var container: DependencyContainer
    
    var body: some View {
        TabView {
            MyFlightsView(container: container)
                .tabItem {
                    Label("My Flights", systemImage: "airplane")
                }
            
            SkyMapView()
                .tabItem {
                    Label("Sky", systemImage: "map")
                }
            
            FocusModeView()
                .tabItem {
                    Label("Focus", systemImage: "brain.head.profile")
                }
            
            ProfileView()
                .tabItem {
                    Label("Profile", systemImage: "person.circle")
                }
        }
    }
}
