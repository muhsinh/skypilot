import Foundation
import Combine

class MyFlightsViewModel: ObservableObject {
    @Published var flights: [Flight] = []
    @Published var isLoading = false
    @Published var errorMessage: String?
    
    private let flightService: FlightDataProvider
    
    init(flightService: FlightDataProvider) {
        self.flightService = flightService
    }
    
    @MainActor
    func loadFlights() async {
        isLoading = true
        errorMessage = nil
        
        do {
            // In a real app, we'd fetch from a local DB or user's account
            // For MVP, we'll just search for a dummy flight to populate the list
            let results = try await flightService.searchFlights(origin: "JFK", destination: "LHR", date: Date())
            self.flights = results
        } catch {
            self.errorMessage = "Failed to load flights: \(error.localizedDescription)"
        }
        
        isLoading = false
    }
    
    @MainActor
    func addFlight(number: String) async {
        isLoading = true
        do {
            if let flight = try await flightService.getFlightByNumber(number, date: Date()) {
                self.flights.append(flight)
            } else {
                errorMessage = "Flight not found"
            }
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }
}
