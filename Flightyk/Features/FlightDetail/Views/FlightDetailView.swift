import SwiftUI

struct FlightDetailView: View {
    @StateObject private var viewModel: FlightDetailViewModel
    @EnvironmentObject var subscriptionManager: SubscriptionManager
    
    init(flight: Flight, container: DependencyContainer) {
        _viewModel = StateObject(wrappedValue: FlightDetailViewModel(flight: flight, weatherService: container.weatherService))
    }
    
    var body: some View {
        ScrollView {
            VStack(spacing: 20) {
                // Header
                FlightHeaderView(flight: viewModel.flight)
                
                // Status Timeline
                StatusTimelineView(status: viewModel.flight.status)
                
                // Map Placeholder
                MapPlaceholderView(flight: viewModel.flight)
                
                // Weather / Chaos (Mid Tier+)
                if subscriptionManager.currentTier != .free {
                    if let weather = viewModel.weather {
                        WeatherCardView(weather: weather, airport: viewModel.flight.arrivalAirport.id)
                    } else if viewModel.isLoadingWeather {
                        ProgressView("Loading Arrival Weather...")
                    }
                } else {
                    UpgradePromoView(feature: "Arrival Weather & Chaos Score")
                }
                
                // Delay Risk (Mid Tier+)
                if subscriptionManager.currentTier != .free {
                    DelayRiskCardView()
                }
            }
            .padding()
        }
        .navigationTitle(viewModel.flight.flightNumber)
        .navigationBarTitleDisplayMode(.inline)
        .task {
            await viewModel.loadWeather()
        }
    }
}

struct FlightHeaderView: View {
    let flight: Flight
    
    var body: some View {
        VStack(spacing: 12) {
            HStack {
                VStack(alignment: .leading) {
                    Text(flight.departureAirport.id)
                        .font(.largeTitle)
                        .bold()
                    Text(flight.departureAirport.city)
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                Spacer()
                Image(systemName: "airplane")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 30)
                    .foregroundColor(.blue)
                Spacer()
                VStack(alignment: .trailing) {
                    Text(flight.arrivalAirport.id)
                        .font(.largeTitle)
                        .bold()
                    Text(flight.arrivalAirport.city)
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
            
            HStack {
                Text(flight.scheduledDepartureTime, style: .time)
                Spacer()
                Text(flight.duration.formatted())
                Spacer()
                Text(flight.scheduledArrivalTime, style: .time)
            }
            .font(.subheadline)
            .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }
}

struct StatusTimelineView: View {
    let status: FlightStatus
    
    var body: some View {
        HStack {
            ForEach(FlightStatus.allCases.prefix(5), id: \.self) { s in
                VStack {
                    Circle()
                        .fill(s == status ? status.color : Color.gray.opacity(0.3))
                        .frame(width: 10, height: 10)
                    Text(s.displayName)
                        .font(.caption2)
                        .fixedSize()
                }
                if s != .landed {
                    Spacer()
                }
            }
        }
        .padding()
    }
}

struct MapPlaceholderView: View {
    let flight: Flight
    
    var body: some View {
        ZStack {
            Color.blue.opacity(0.1)
            Text("3D Map View")
                .foregroundColor(.blue)
            
            // Simple path visualization
            Path { path in
                path.move(to: CGPoint(x: 50, y: 150))
                path.addQuadCurve(to: CGPoint(x: 300, y: 50), control: CGPoint(x: 175, y: 0))
            }
            .stroke(Color.blue, style: StrokeStyle(lineWidth: 2, dash: [5]))
            
            Image(systemName: "airplane")
                .rotationEffect(.degrees(-45))
                .offset(x: 0, y: -20)
        }
        .frame(height: 200)
        .cornerRadius(12)
        .overlay(
            RoundedRectangle(cornerRadius: 12)
                .stroke(Color.blue.opacity(0.3), lineWidth: 1)
        )
    }
}

struct WeatherCardView: View {
    let weather: WeatherData
    let airport: String
    
    var body: some View {
        VStack(alignment: .leading) {
            Text("Arrival Weather: \(airport)")
                .font(.headline)
            HStack {
                Image(systemName: "cloud.sun.fill") // Dynamic icon in real app
                    .font(.largeTitle)
                VStack(alignment: .leading) {
                    Text("\(Int(weather.temperature))°C")
                        .font(.title2)
                        .bold()
                    Text(weather.condition)
                        .foregroundColor(.secondary)
                }
                Spacer()
                VStack(alignment: .trailing) {
                    Text("Wind")
                        .font(.caption)
                    Text("\(Int(weather.windSpeed)) km/h")
                }
            }
        }
        .padding()
        .background(Color.white)
        .cornerRadius(12)
        .shadow(radius: 2)
    }
}

struct DelayRiskCardView: View {
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                Image(systemName: "exclamationmark.triangle.fill")
                    .foregroundColor(.orange)
                Text("Delay Risk: Medium")
                    .font(.headline)
            }
            Text("Inbound aircraft is arriving 15 mins late.")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.orange.opacity(0.1))
        .cornerRadius(12)
    }
}

struct UpgradePromoView: View {
    let feature: String
    
    var body: some View {
        VStack {
            Text("Upgrade to see \(feature)")
                .font(.headline)
            Button("View Plans") {
                // Trigger upgrade flow
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
        .frame(maxWidth: .infinity)
        .background(Color(.systemGray6))
        .cornerRadius(12)
    }
}

extension TimeInterval {
    func formatted() -> String {
        let hours = Int(self) / 3600
        let minutes = Int(self) % 3600 / 60
        return "\(hours)h \(minutes)m"
    }
}
