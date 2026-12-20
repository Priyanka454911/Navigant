export type SafetyStatus = 'Safe' | 'Caution' | 'Overspeeding';

export type AlertSeverity = 'high' | 'medium' | 'low';

export type RiskyZoneType =
  | 'Sharp Curve'
  | 'School Zone'
  | 'Accident-Prone Area'
  | 'Construction Zone';

export interface RouteWaypoint {
  lat: number;
  lng: number;
  speedLimit: number; // km/h
  targetSpeed: number; // km/h (simulated)
  roadName: string;
}

export interface RiskyZone {
  id: string;
  name: string;
  type: RiskyZoneType;
  lat: number;
  lng: number;
  radiusMeters: number;
  recommendedSpeed: number; // km/h
  description: string;
}

export interface HazardAlert {
  id: string;
  type: 'overspeed' | 'risky_zone' | 'manual_hazard';
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  location: string;
}

export interface SpeedSample {
  tick: number;
  speed: number;
  speedLimit: number;
}

export type SimMultiplier = 1 | 2 | 5;

export interface GeoLocationPoint {
  lat: number;
  lng: number;
  label: string;
}

export interface CalculatedRoute {
  origin: GeoLocationPoint;
  destination: GeoLocationPoint;
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
}

export type HazardCategory =
  | 'Potholes / damaged roads'
  | 'No streetlights / poorly lit roads'
  | 'Accident-prone locations'
  | 'Waterlogging'
  | 'Road construction'
  | 'Road blockage';

export type HazardVerificationStatus =
  | 'Verified'
  | 'Community Reported'
  | 'Demo';

export interface RouteHazardReport {
  id: string;
  category: HazardCategory;
  lat: number;
  lng: number;
  locationDescription: string;
  reportedAt: string;
  source: string;
  verificationStatus: HazardVerificationStatus;
}

export type DataClassification =
  | 'Official Data'
  | 'OpenStreetMap Data'
  | 'Community Reported'
  | 'Demo Data';

export type OsmInfraCategory =
  | 'Street Lighting'
  | 'Road Surface'
  | 'Road Construction'
  | 'Road Closure'
  | 'Traffic Signal';

export interface OsmInfrastructureItem {
  id: string;
  category: OsmInfraCategory;
  lat: number;
  lng: number;
  name: string;
  details: string;
  source: 'OpenStreetMap Overpass API';
  classification: 'OpenStreetMap Data';
}

export interface MorthStateStat {
  state: string;
  year: number;
  accidents?: number;
  fatalities?: number;
  note: string;
  source: string;
  classification: 'Official Data';
}
