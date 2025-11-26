import Foundation
import Combine

class SubscriptionManager: ObservableObject {
    @Published var currentTier: SubscriptionTier = .free
    
    func upgrade(to tier: SubscriptionTier) {
        self.currentTier = tier
    }
    
    // Feature flags helpers
    var canUseGlobal3DMap: Bool { currentTier.canUseGlobal3DMap }
    var canAccessPilotTrafficView: Bool { currentTier.canAccessPilotTrafficView }
}
