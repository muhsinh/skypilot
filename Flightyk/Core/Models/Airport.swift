import Foundation
import CoreLocation

struct Airport: Identifiable, Codable, Hashable {
    let id: String // IATA code, e.g., "JFK"
    let iata: String
    let icao: String?
    let name: String
    let city: String
    let country: String
    let latitude: Double
    let longitude: Double
    let timezone: String?
    
    var coordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
    }
    
    static let mockJFK = Airport(
        id: "JFK", iata: "JFK", icao: "KJFK",
        name: "John F. Kennedy International Airport",
        city: "New York", country: "USA",
        latitude: 40.6413, longitude: -73.7781,
        timezone: "America/New_York"
    )
    
    static let mockLHR = Airport(
        id: "LHR", iata: "LHR", icao: "EGLL",
        name: "Heathrow Airport",
        city: "London", country: "UK",
        latitude: 51.4700, longitude: -0.4543,
        timezone: "Europe/London"
    )
}
