import Foundation

struct WeatherData {
    let temperature: Double
    let condition: String
    let windSpeed: Double
    // Add more fields as needed for METAR/TAF later
}

protocol WeatherProvider {
    func getAirportWeather(icao: String) async throws -> WeatherData
}

class OpenMeteoWeatherProvider: WeatherProvider {
    func getAirportWeather(icao: String) async throws -> WeatherData {
        // For MVP, we'll use a hardcoded lat/long for the airport lookup or would need a DB.
        // Let's assume we pass coordinates or look them up.
        // For this example, I'll fetch weather for a fixed location (London) just to demonstrate the API call working.
        // In a real app, we'd look up the Airport's lat/long first.
        
        let lat = 51.5074
        let lon = -0.1278
        
        let urlString = "https://api.open-meteo.com/v1/forecast?latitude=\(lat)&longitude=\(lon)&current=temperature_2m,wind_speed_10m,weather_code"
        guard let url = URL(string: urlString) else {
            throw URLError(.badURL)
        }
        
        let (data, _) = try await URLSession.shared.data(from: url)
        let response = try JSONDecoder().decode(OpenMeteoResponse.self, from: data)
        
        return WeatherData(
            temperature: response.current.temperature_2m,
            condition: mapWeatherCode(response.current.weather_code),
            windSpeed: response.current.wind_speed_10m
        )
    }
    
    private func mapWeatherCode(_ code: Int) -> String {
        switch code {
        case 0: return "Clear sky"
        case 1, 2, 3: return "Partly cloudy"
        case 45, 48: return "Fog"
        case 51...55, 61...65: return "Rain"
        case 71...77: return "Snow"
        case 95...99: return "Thunderstorm"
        default: return "Unknown"
        }
    }
}

struct OpenMeteoResponse: Codable {
    let current: CurrentWeather
}

struct CurrentWeather: Codable {
    let temperature_2m: Double
    let wind_speed_10m: Double
    let weather_code: Int
}
