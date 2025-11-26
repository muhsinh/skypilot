import Foundation

enum SubscriptionTier: String, Codable, CaseIterable {
    case free
    case personalPlus
    case pilotPro
    
    var displayName: String {
        switch self {
        case .free: return "Basic"
        case .personalPlus: return "Personal Plus"
        case .pilotPro: return "Pilot Pro"
        }
    }
    
    var canUseGlobal3DMap: Bool {
        self != .free
    }
    
    var canAccessPilotTrafficView: Bool {
        self == .pilotPro
    }
    
    var canSeeAdvancedDelayInsights: Bool {
        self != .free
    }
}
