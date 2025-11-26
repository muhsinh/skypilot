import SwiftUI

struct MyFlightsView: View {
    @StateObject private var viewModel: MyFlightsViewModel
    @EnvironmentObject var container: DependencyContainer
    
    init(container: DependencyContainer) {
        _viewModel = StateObject(wrappedValue: MyFlightsViewModel(flightService: container.flightService))
    }
    
    var body: some View {
        NavigationView {
            List {
                if viewModel.isLoading && viewModel.flights.isEmpty {
                    ProgressView()
                } else if viewModel.flights.isEmpty {
                    ContentUnavailableView("No Flights", systemImage: "airplane", description: Text("Add a flight to get started"))
                } else {
                    ForEach(viewModel.flights) { flight in
                        NavigationLink(destination: FlightDetailView(flight: flight, container: container)) {
                            FlightRowView(flight: flight)
                        }
                    }
                }
            }
            .navigationTitle("My Flights")
            .toolbar {
                Button(action: {
                    Task {
                        await viewModel.addFlight(number: "BA112") // Mock add
                    }
                }) {
                    Image(systemName: "plus")
                }
            }
            .task {
                if viewModel.flights.isEmpty {
                    await viewModel.loadFlights()
                }
            }
        }
    }
}

struct FlightRowView: View {
    let flight: Flight
    
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(flight.airlineCode + flight.flightNumber)
                    .font(.headline)
                Spacer()
                Text(flight.status.displayName)
                    .font(.caption)
                    .padding(4)
                    .background(flight.status.color.opacity(0.2))
                    .foregroundColor(flight.status.color)
                    .cornerRadius(4)
            }
            
            HStack {
                Text(flight.departureAirport.id)
                Image(systemName: "arrow.right")
                    .font(.caption)
                Text(flight.arrivalAirport.id)
                
                Spacer()
                
                Text(flight.scheduledDepartureTime, style: .date)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
        }
        .padding(.vertical, 4)
    }
}
