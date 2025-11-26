import Foundation

struct TrafficAircraft: Identifiable {
    let id: String // ICAO24 or similar
    let callsign: String
    let latitude: Double
    let longitude: Double
    let altitude: Double // feet
    let heading: Double // degrees
    let speed: Double // knots
}

protocol TrafficDataProvider {
    func getTrafficInBounds(minLat: Double, maxLat: Double, minLon: Double, maxLon: Double) async throws -> [TrafficAircraft]
}

class MockTrafficProvider: TrafficDataProvider {
    func getTrafficInBounds(minLat: Double, maxLat: Double, minLon: Double, maxLon: Double) async throws -> [TrafficAircraft] {
        // Return some random planes within bounds
        return [
            TrafficAircraft(id: "a1", callsign: "BAW112", latitude: (minLat + maxLat)/2, longitude: (minLon + maxLon)/2, altitude: 35000, heading: 90, speed: 450),
            TrafficAircraft(id: "a2", callsign: "UAL100", latitude: (minLat + maxLat)/2 + 0.1, longitude: (minLon + maxLon)/2 + 0.1, altitude: 32000, heading: 270, speed: 460)
        ]
    }
}
