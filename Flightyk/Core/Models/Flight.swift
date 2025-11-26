import Foundation

struct Flight: Identifiable, Codable {
    let id: String
    let flightNumber: String // e.g., "AA100"
    let airlineCode: String // e.g., "AA"
    let airlineName: String
    
    let departureAirport: Airport
    let arrivalAirport: Airport
    
    let scheduledDepartureTime: Date
    let scheduledArrivalTime: Date
    
    var actualDepartureTime: Date?
    var actualArrivalTime: Date?
    
    var status: FlightStatus
    var aircraftType: String? // e.g., "B777-300ER"
    
    var gate: String?
    var terminal: String?
    
    // Computed properties
    var duration: TimeInterval {
        scheduledArrivalTime.timeIntervalSince(scheduledDepartureTime)
    }
    
    var progress: Double {
        guard status == .enRoute || status == .departed else {
            if status == .landed { return 1.0 }
            return 0.0
        }
        
        let now = Date()
        guard let dep = actualDepartureTime ?? Optional(scheduledDepartureTime) else { return 0.0 }
        let arr = actualArrivalTime ?? scheduledArrivalTime
        
        let total = arr.timeIntervalSince(dep)
        let elapsed = now.timeIntervalSince(dep)
        
        return max(0.0, min(1.0, elapsed / total))
    }
    
    static let mockFlight = Flight(
        id: "mock-1",
        flightNumber: "BA112",
        airlineCode: "BA",
        airlineName: "British Airways",
        departureAirport: .mockJFK,
        arrivalAirport: .mockLHR,
        scheduledDepartureTime: Date().addingTimeInterval(-3600), // 1 hour ago
        scheduledArrivalTime: Date().addingTimeInterval(20000), // ~5.5 hours from now
        actualDepartureTime: Date().addingTimeInterval(-3500),
        actualArrivalTime: nil,
        status: .enRoute,
        aircraftType: "Boeing 777",
        gate: "B12",
        terminal: "7"
    )
}
