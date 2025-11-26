import Foundation

protocol FlightDataProvider {
    func searchFlights(origin: String, destination: String, date: Date) async throws -> [Flight]
    func getFlightByNumber(_ number: String, date: Date) async throws -> Flight?
    func getFlightStatus(id: String) async throws -> FlightStatus
}

// Stub implementation for now to satisfy DependencyContainer
class MockFlightProvider: FlightDataProvider {
    func searchFlights(origin: String, destination: String, date: Date) async throws -> [Flight] {
        // Return mock data
        return [Flight.mockFlight]
    }
    
    func getFlightByNumber(_ number: String, date: Date) async throws -> Flight? {
        return Flight.mockFlight
    }
    
    func getFlightStatus(id: String) async throws -> FlightStatus {
        return .enRoute
    }
}
