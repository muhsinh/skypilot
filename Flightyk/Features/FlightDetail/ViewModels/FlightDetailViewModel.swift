import Foundation
import Combine

class FlightDetailViewModel: ObservableObject {
    @Published var flight: Flight
    @Published var weather: WeatherData?
    @Published var isLoadingWeather = false
    
    private let weatherService: WeatherProvider
    
    init(flight: Flight, weatherService: WeatherProvider) {
        self.flight = flight
        self.weatherService = weatherService
    }
    
    @MainActor
    func loadWeather() async {
        guard let icao = flight.arrivalAirport.icao else { return }
        isLoadingWeather = true
        do {
            self.weather = try await weatherService.getAirportWeather(icao: icao)
        } catch {
            print("Failed to load weather: \(error)")
        }
        isLoadingWeather = false
    }
}
