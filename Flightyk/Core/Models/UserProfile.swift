import Foundation

struct UserProfile: Codable {
    var id: String
    var email: String
    var homeAirport: Airport?
    var isPilotMode: Bool
    
    static let mock = UserProfile(
        id: "user-1",
        email: "demo@flightyk.com",
        homeAirport: .mockJFK,
        isPilotMode: false
    )
}
