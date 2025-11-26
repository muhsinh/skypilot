# Backend & API Strategy

## Current State (MVP)
- **Architecture**: Client-side only (iOS App directly calls 3rd party APIs).
- **APIs**:
  - Flight Data: Aviationstack (Direct HTTP calls).
  - Weather: Open-Meteo (Direct HTTP calls).
  - Traffic: Mock / Direct.

## Future State (Backend-for-Frontend)
To scale Flightyk and hide API keys, we will introduce a backend layer.

### Proposed Stack
- **Language**: Python (FastAPI) or TypeScript (NestJS).
- **Hosting**: AWS Lambda or Google Cloud Run (Serverless).

### Migration Steps

1. **Proxy Layer**
   - Move `AviationstackFlightProvider` logic to the server.
   - iOS App calls `https://api.flightyk.com/flights/...`
   - Server holds the real API secrets.

2. **Caching & Rate Limiting**
   - Implement Redis caching on the server to reduce calls to Aviationstack (saving money).
   - Cache flight status for 1-5 minutes.
   - Cache static data (routes, airports) for 24 hours.

3. **Data Normalization**
   - The server maps disparate provider formats (Aviationstack, FlightAware, Cirium) into the standard `Flightyk` JSON format.
   - This allows us to swap vendors without updating the iOS app code.

4. **User Accounts**
   - Migrate from local-only storage to a Postgres database.
   - Sync "My Flights" across devices.

## API Swappability
The iOS app uses protocol-based dependency injection (`FlightDataProvider`).
- **Current**: `AviationstackFlightProvider : FlightDataProvider`
- **Future**: `FlightykBackendProvider : FlightDataProvider`

This ensures the UI code (`ViewModel`) never needs to know *where* the data comes from.
