import { LocationCoordinates } from '../../types';
import { config } from '../../config/env';

export interface RouteResult {
  origin: string;
  destination: string;
  distanceKm: number;
  durationMinutes: number;
  provider: 'OSRM' | 'Haversine-FastEngine';
  routeStatus: 'calculated' | 'fallback_estimated';
  waypoints: string[];
  polyline?: string;
}

export class OSRMRoutingService {
  private static instance: OSRMRoutingService;

  private constructor() {}

  public static getInstance(): OSRMRoutingService {
    if (!OSRMRoutingService.instance) {
      OSRMRoutingService.instance = new OSRMRoutingService();
    }
    return OSRMRoutingService.instance;
  }

  public async calculateRoute(
    originCoords: LocationCoordinates,
    destCoords: LocationCoordinates,
    originName: string,
    destName: string
  ): Promise<RouteResult> {
    if (!config.routing.useMockRouting) {
      try {
        const url = `${config.routing.osrmUrl}/route/v1/driving/${originCoords.longitude},${originCoords.latitude};${destCoords.longitude},${destCoords.latitude}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        if (response.ok) {
          const data = (await response.json()) as {
            routes: Array<{ distance: number; duration: number; geometry: { coordinates: number[][] } }>;
          };
          if (data.routes && data.routes.length > 0) {
            const primaryRoute = data.routes[0];
            const distanceKm = Number((primaryRoute.distance / 1000).toFixed(1));
            const durationMinutes = Math.max(1, Math.round(primaryRoute.duration / 60));

            return {
              origin: originName,
              destination: destName,
              distanceKm,
              durationMinutes,
              provider: 'OSRM',
              routeStatus: 'calculated',
              waypoints: [originName, 'Expressway Corridor', destName],
            };
          }
        }
      } catch (err) {
        console.warn(`[OSRMRoutingService] OSRM live routing call failed (${(err as Error).message}), using Haversine calculation.`);
      }
    }

    // Fast Haversine estimation with urban traffic factor (1.45x)
    const distanceKm = this.calculateHaversineDistance(
      originCoords.latitude,
      originCoords.longitude,
      destCoords.latitude,
      destCoords.longitude
    );

    // Urban emergency speed: approx 32 km/h with siren
    const durationMinutes = Math.max(8, Math.round((distanceKm / 32) * 60));

    return {
      origin: originName,
      destination: destName,
      distanceKm: Number(distanceKm.toFixed(1)),
      durationMinutes,
      provider: 'Haversine-FastEngine',
      routeStatus: 'fallback_estimated',
      waypoints: [originName, 'Transit Checkpoint', destName],
    };
  }

  public calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const straightLine = R * c;
    return straightLine * 1.35; // Apply 1.35x road curvature factor
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
