import Foundation
import SwiftUI

class DependencyContainer: ObservableObject {
    let flightService: FlightDataProvider
    let weatherService: WeatherProvider
    let subscriptionManager: SubscriptionManager
    
    init() {
        // Initialize services
        // Ideally these would be injected or configured based on environment
        self.flightService = MockFlightProvider() // Start with mock
        self.weatherService = OpenMeteoWeatherProvider()
        self.subscriptionManager = SubscriptionManager()
    }
}
