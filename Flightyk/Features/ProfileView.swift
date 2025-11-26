import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var subscriptionManager: SubscriptionManager
    
    var body: some View {
        NavigationView {
            List {
                Section(header: Text("Account")) {
                    HStack {
                        Image(systemName: "person.circle.fill")
                            .font(.largeTitle)
                            .foregroundColor(.gray)
                        VStack(alignment: .leading) {
                            Text("Demo User")
                                .font(.headline)
                            Text("demo@flightyk.com")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                }
                
                Section(header: Text("Subscription")) {
                    HStack {
                        Text("Current Plan")
                        Spacer()
                        Text(subscriptionManager.currentTier.displayName)
                            .bold()
                            .foregroundColor(.blue)
                    }
                    
                    if subscriptionManager.currentTier != .pilotPro {
                        Button("Upgrade to Pilot Pro") {
                            subscriptionManager.upgrade(to: .pilotPro)
                        }
                        .foregroundColor(.blue)
                    }
                    
                    if subscriptionManager.currentTier == .free {
                        Button("Upgrade to Personal Plus") {
                            subscriptionManager.upgrade(to: .personalPlus)
                        }
                        .foregroundColor(.blue)
                    }
                    
                    if subscriptionManager.currentTier != .free {
                        Button("Downgrade to Free") {
                            subscriptionManager.upgrade(to: .free)
                        }
                        .foregroundColor(.red)
                    }
                }
                
                Section(header: Text("Settings")) {
                    Toggle("Pilot Mode", isOn: .constant(false))
                    Text("Home Airport: JFK")
                }
            }
            .navigationTitle("Profile")
        }
    }
}
