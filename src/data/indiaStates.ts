export interface IndiaRegion {
  name: string;
  type: 'State' | 'Union Territory';
  /** Matching NAME_1 values in public/data/india-states.geojson */
  geoJsonNames: string[];
  /** Fallback [lat, lng] center if GeoJSON is unavailable */
  center: [number, number];
  zoom: number;
}

export const ALL_INDIA_OPTION = 'All India';
export const DEFAULT_STATE = 'Madhya Pradesh';

/**
 * Complete list of all 28 Indian States and 8 Union Territories (36 total).
 */
export const INDIA_STATES_AND_UTS: IndiaRegion[] = [
  // 28 States
  { name: 'Andhra Pradesh', type: 'State', geoJsonNames: ['Andhra Pradesh'], center: [15.9129, 79.74], zoom: 6 },
  { name: 'Arunachal Pradesh', type: 'State', geoJsonNames: ['Arunachal Pradesh'], center: [28.218, 94.7278], zoom: 7 },
  { name: 'Assam', type: 'State', geoJsonNames: ['Assam'], center: [26.2006, 92.9376], zoom: 7 },
  { name: 'Bihar', type: 'State', geoJsonNames: ['Bihar'], center: [25.0961, 85.3131], zoom: 7 },
  { name: 'Chhattisgarh', type: 'State', geoJsonNames: ['Chhattisgarh'], center: [21.2787, 81.8661], zoom: 6 },
  { name: 'Goa', type: 'State', geoJsonNames: ['Goa'], center: [15.2993, 74.124], zoom: 9 },
  { name: 'Gujarat', type: 'State', geoJsonNames: ['Gujarat'], center: [22.2587, 71.1924], zoom: 6 },
  { name: 'Haryana', type: 'State', geoJsonNames: ['Haryana'], center: [29.0588, 76.0856], zoom: 7 },
  { name: 'Himachal Pradesh', type: 'State', geoJsonNames: ['Himachal Pradesh'], center: [31.1048, 77.1734], zoom: 7 },
  { name: 'Jharkhand', type: 'State', geoJsonNames: ['Jharkhand'], center: [23.6102, 85.2799], zoom: 7 },
  { name: 'Karnataka', type: 'State', geoJsonNames: ['Karnataka'], center: [15.3173, 75.7139], zoom: 6 },
  { name: 'Kerala', type: 'State', geoJsonNames: ['Kerala'], center: [10.8505, 76.2711], zoom: 7 },
  { name: 'Madhya Pradesh', type: 'State', geoJsonNames: ['Madhya Pradesh'], center: [22.9734, 78.6569], zoom: 6 },
  { name: 'Maharashtra', type: 'State', geoJsonNames: ['Maharashtra'], center: [19.7515, 75.7139], zoom: 6 },
  { name: 'Manipur', type: 'State', geoJsonNames: ['Manipur'], center: [24.6637, 93.9063], zoom: 8 },
  { name: 'Meghalaya', type: 'State', geoJsonNames: ['Meghalaya'], center: [25.467, 91.3662], zoom: 8 },
  { name: 'Mizoram', type: 'State', geoJsonNames: ['Mizoram'], center: [23.1645, 92.9376], zoom: 8 },
  { name: 'Nagaland', type: 'State', geoJsonNames: ['Nagaland'], center: [26.1584, 94.5624], zoom: 8 },
  { name: 'Odisha', type: 'State', geoJsonNames: ['Orissa', 'Odisha'], center: [20.9517, 85.0985], zoom: 7 },
  { name: 'Punjab', type: 'State', geoJsonNames: ['Punjab'], center: [31.1471, 75.3412], zoom: 7 },
  { name: 'Rajasthan', type: 'State', geoJsonNames: ['Rajasthan'], center: [27.0238, 74.2179], zoom: 6 },
  { name: 'Sikkim', type: 'State', geoJsonNames: ['Sikkim'], center: [27.533, 88.5122], zoom: 9 },
  { name: 'Tamil Nadu', type: 'State', geoJsonNames: ['Tamil Nadu'], center: [11.1271, 78.6569], zoom: 6 },
  { name: 'Telangana', type: 'State', geoJsonNames: ['Telangana', 'Andhra Pradesh'], center: [18.1124, 79.0193], zoom: 7 },
  { name: 'Tripura', type: 'State', geoJsonNames: ['Tripura'], center: [23.9408, 91.9882], zoom: 8 },
  { name: 'Uttar Pradesh', type: 'State', geoJsonNames: ['Uttar Pradesh'], center: [26.8467, 80.9462], zoom: 6 },
  { name: 'Uttarakhand', type: 'State', geoJsonNames: ['Uttaranchal', 'Uttarakhand'], center: [30.0668, 79.0193], zoom: 7 },
  { name: 'West Bengal', type: 'State', geoJsonNames: ['West Bengal'], center: [22.9868, 87.855], zoom: 6 },

  // 8 Union Territories
  { name: 'Andaman and Nicobar Islands', type: 'Union Territory', geoJsonNames: ['Andaman and Nicobar'], center: [11.7401, 92.6586], zoom: 7 },
  { name: 'Chandigarh', type: 'Union Territory', geoJsonNames: ['Chandigarh'], center: [30.7333, 76.7794], zoom: 11 },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'Union Territory', geoJsonNames: ['Dadra and Nagar Haveli', 'Daman and Diu'], center: [20.1809, 73.0169], zoom: 9 },
  { name: 'Delhi', type: 'Union Territory', geoJsonNames: ['Delhi'], center: [28.7041, 77.1025], zoom: 10 },
  { name: 'Jammu and Kashmir', type: 'Union Territory', geoJsonNames: ['Jammu and Kashmir'], center: [33.7782, 76.5762], zoom: 7 },
  { name: 'Ladakh', type: 'Union Territory', geoJsonNames: ['Ladakh', 'Jammu and Kashmir'], center: [34.1526, 77.5771], zoom: 7 },
  { name: 'Lakshadweep', type: 'Union Territory', geoJsonNames: ['Lakshadweep'], center: [10.5667, 72.6417], zoom: 8 },
  { name: 'Puducherry', type: 'Union Territory', geoJsonNames: ['Puducherry'], center: [11.9416, 79.8083], zoom: 10 },
];
