import SwiftUI

struct FocusModeView: View {
    @State private var isFocusActive = false
    @State private var timeRemaining: TimeInterval = 3600 // 1 hour
    
    var body: some View {
        VStack(spacing: 30) {
            Text("In-Flight Focus")
                .font(.largeTitle)
                .bold()
            
            if isFocusActive {
                VStack {
                    Text(timeRemaining.formatted())
                        .font(.system(size: 60, weight: .monospacedDigit))
                    
                    Text("Time until landing")
                        .foregroundColor(.secondary)
                }
                .padding()
                .background(Circle().stroke(Color.blue, lineWidth: 4))
                
                Button("End Session") {
                    isFocusActive = false
                }
                .buttonStyle(.bordered)
                .tint(.red)
                
            } else {
                VStack(spacing: 10) {
                    Text("Select a flight to start focus mode")
                        .foregroundColor(.secondary)
                    
                    Button("Start Focus Session") {
                        isFocusActive = true
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                }
            }
            
            Spacer()
        }
        .padding()
    }
}
