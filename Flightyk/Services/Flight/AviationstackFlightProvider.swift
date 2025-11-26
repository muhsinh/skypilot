import Foundation

// MARK: - Aviationstack Response Models
struct AviationstackResponse: Codable {
    let data: [AviationstackFlightData]
}

struct AviationstackFlightData: Codable {
    let flight_date: String
    let flight_status: String
    let departure: AviationstackAirportInfo
    let arrival: AviationstackAirportInfo
    let airline: AviationstackAirlineInfo
    let flight: AviationstackFlightInfo
    let aircraft: AviationstackAircraftInfo?
}

struct AviationstackAirportInfo: Codable {
    let airport: String
    let timezone: String
    let iata: String
    let icao: String
    let terminal: String?
    let gate: String?
    let scheduled: String
    let estimated: String?
    let actual: String?
}

struct AviationstackAirlineInfo: Codable {
    let name: String
    let iata: String
    let icao: String
}

struct AviationstackFlightInfo: Codable {
    let number: String
    let iata: String
    let icao: String
}

struct AviationstackAircraftInfo: Codable {
    let registration: String?
    let iata: String?
    let icao: String?
    let icao24: String?
}

// MARK: - Provider Implementation
class AviationstackFlightProvider: FlightDataProvider {
    private let apiKey 5573e9be8ed28b7d3dcaaf3c97a4bf02

    private let baseURL = "http://api.aviationstack.com/v1"
    
    init(apiKey: String = "YOUR_API_KEY") { // In real app, fetch from config
        self.apiKey = apiKey
    }
    
    func searchFlights(origin: String, destination: String, date: Date) async throws -> [Flight] {
        // Implementation would go here
        // For MVP, we might just rely on flight number search as free tier is limited
        return []
    }
    
    func getFlightByNumber(_ number: String, date: Date) async throws -> Flight? {
        guard let url = URL(string: "\(baseURL)/flights?access_key=\(apiKey)&flight_iata=\(number)") else {
            throw URLError(.badURL)
        }
        
        let (data, _) = try await URLSession.shared.data(from: url)
        let response = try JSONDecoder().decode(AviationstackResponse.self, from: data)
        
        guard let flightData = response.data.first else { return nil }
        return mapToFlight(flightData)
    }
    
    func getFlightStatus(id: String) async throws -> FlightStatus {
        // In a real implementation, we'd fetch by ID.
        // Aviationstack doesn't have a persistent stable ID in the free tier easily,
        // so we might re-fetch by flight number or just return a mock status if we can't.
        return .unknown
    }
    
    private func mapToFlight(_ data: AviationstackFlightData) -> Flight {
        // Helper to parse dates
        let formatter = ISO8601DateFormatter()
        // Note: Aviationstack dates might need custom formatting depending on response
        
        let depTime = formatter.date(from: data.departure.scheduled) ?? Date()
        let arrTime = formatter.date(from: data.arrival.scheduled) ?? Date()
        
        return Flight(
            id: UUID().uuidString, // Generate a temp ID
            flightNumber: data.flight.iata,
            airlineCode: data.airline.iata,
            airlineName: data.airline.name,
            departureAirport: Airport(
                id: data.departure.iata,
                iata: data.departure.iata,
                icao: data.departure.icao,
                name: data.departure.airport,
                city: "", // API doesn't always provide city directly in this endpoint
                country: "",
                latitude: 0, // Would need airport DB to fill this
                longitude: 0,
                timezone: data.departure.timezone
            ),
            arrivalAirport: Airport(
                id: data.arrival.iata,
                iata: data.arrival.iata,
                icao: data.arrival.icao,
                name: data.arrival.airport,
                city: "",
                country: "",
                latitude: 0,
                longitude: 0,
                timezone: data.arrival.timezone
            ),
            scheduledDepartureTime: depTime,
            scheduledArrivalTime: arrTime,
            actualDepartureTime: formatter.date(from: data.departure.actual ?? ""),
            actualArrivalTime: formatter.date(from: data.arrival.actual ?? ""),
            status: mapStatus(data.flight_status),
            aircraftType: data.aircraft?.iata,
            gate: data.departure.gate,
            terminal: data.departure.terminal
        )
    }
    
    private func mapStatus(_ status: String) -> FlightStatus {
        switch status.lowercased() {
        case "scheduled": return .scheduled
        case "active": return .enRoute
        case "landed": return .landed
        case "cancelled": return .canceled
        case "incident": return .diverted
        case "diverted": return .diverted
        default: return .unknown
        }
    }
}
