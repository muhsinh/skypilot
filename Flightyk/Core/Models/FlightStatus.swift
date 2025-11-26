import Foundation
import SwiftUI

enum FlightStatus: String, Codable, CaseIterable {
    case scheduled
    case boarding
    case departed
    case enRoute = "en_route"
    case landed
    case diverted
    case canceled
    case unknown
    
    var displayName: String {
        switch self {
        case .enRoute: return "En Route"
        default: return rawValue.capitalized
        }
    }
    
    var color: Color {
        switch self {
        case .scheduled: return .blue
        case .boarding: return .green
        case .departed, .enRoute: return .indigo
        case .landed: return .gray
        case .diverted: return .orange
        case .canceled: return .red
        case .unknown: return .secondary
        }
    }
}
