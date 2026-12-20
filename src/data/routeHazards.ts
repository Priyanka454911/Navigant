import { HazardCategory, RouteHazardReport } from '../types/roadguard';

export const HAZARD_CATEGORIES: HazardCategory[] = [
  'Potholes / damaged roads',
  'No streetlights / poorly lit roads',
  'Accident-prone locations',
  'Waterlogging',
  'Road construction',
  'Road blockage',
];

/**
 * Verified road hazard reports from trusted/official sources.
 * Empty until a genuine verified data source is integrated.
 */
export const VERIFIED_HAZARDS: RouteHazardReport[] = [];

/**
 * Community-submitted road hazard reports (unverified).
 * Empty until Phase 3 community reporting backend is connected.
 */
export const COMMUNITY_HAZARDS: RouteHazardReport[] = [];

/**
 * Artificial sample hazard data used ONLY for hackathon demonstration
 * along Indore/Madhya Pradesh sample corridors.
 */
export const DEMO_ROUTE_HAZARDS: RouteHazardReport[] = [
  {
    id: 'demo-h-1',
    category: 'Potholes / damaged roads',
    lat: 22.7435,
    lng: 75.8902,
    locationDescription: 'AB Road near LIG Link (Sample Demo)',
    reportedAt: '2026-12-19 10:15 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
  {
    id: 'demo-h-2',
    category: 'Road construction',
    lat: 22.7351,
    lng: 75.8869,
    locationDescription: 'LIG Square Metro Corridor (Sample Demo)',
    reportedAt: '2026-12-19 09:40 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
  {
    id: 'demo-h-3',
    category: 'Accident-prone locations',
    lat: 22.7241,
    lng: 75.8781,
    locationDescription: 'MG Road – High Court Bend (Sample Demo)',
    reportedAt: '2026-12-19 08:30 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
  {
    id: 'demo-h-4',
    category: 'Waterlogging',
    lat: 22.7189,
    lng: 75.8622,
    locationDescription: 'Regal – Rajwada Low-Lying Stretch (Sample Demo)',
    reportedAt: '2026-12-19 07:50 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
  {
    id: 'demo-h-5',
    category: 'No streetlights / poorly lit roads',
    lat: 22.7052,
    lng: 75.8794,
    locationDescription: 'Navlakha – Ring Road Stretch (Sample Demo)',
    reportedAt: '2026-12-18 22:10 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
  {
    id: 'demo-h-6',
    category: 'Road blockage',
    lat: 22.6978,
    lng: 75.8685,
    locationDescription: 'Bhawarkua Junction Approach (Sample Demo)',
    reportedAt: '2026-12-19 11:05 IST',
    source: 'RoadGuard Demo Dataset',
    verificationStatus: 'Demo',
  },
];

export const ALL_ROUTE_HAZARDS: RouteHazardReport[] = [
  ...VERIFIED_HAZARDS,
  ...COMMUNITY_HAZARDS,
  ...DEMO_ROUTE_HAZARDS,
];
