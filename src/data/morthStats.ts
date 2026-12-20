import { MorthStateStat } from '../types/roadguard';

/**
 * Official published statistics from Ministry of Road Transport and Highways (MoRTH),
 * "Road Accidents in India - 2022" (published by Transport Research Wing, morth.gov.in).
 *
 * NOTE: These are aggregated state/national totals, NOT GPS coordinates.
 */
export const MORTH_NATIONAL_2022: MorthStateStat = {
  state: 'All India',
  year: 2022,
  accidents: 461312,
  fatalities: 168491,
  note: 'National total from MoRTH Road Accidents in India 2022 report.',
  source: 'Ministry of Road Transport and Highways (morth.gov.in)',
  classification: 'Official Data',
};

export const MORTH_STATE_STATS_2022: MorthStateStat[] = [
  {
    state: 'Tamil Nadu',
    year: 2022,
    accidents: 64105,
    fatalities: 17884,
    note: 'Highest total road accidents among Indian states in 2022.',
    source: 'MoRTH Road Accidents in India 2022 (morth.gov.in)',
    classification: 'Official Data',
  },
  {
    state: 'Madhya Pradesh',
    year: 2022,
    accidents: 54432,
    note: '2nd highest total road accidents among Indian states in 2022.',
    source: 'MoRTH Road Accidents in India 2022 (morth.gov.in)',
    classification: 'Official Data',
  },
  {
    state: 'Maharashtra',
    year: 2022,
    accidents: 33383,
    fatalities: 15224,
    note: '3rd highest road crash fatalities among Indian states in 2022.',
    source: 'MoRTH Road Accidents in India 2022 (morth.gov.in)',
    classification: 'Official Data',
  },
  {
    state: 'Uttar Pradesh',
    year: 2022,
    fatalities: 22595,
    note: 'Highest total road crash fatalities among Indian states in 2022.',
    source: 'MoRTH Road Accidents in India 2022 (morth.gov.in)',
    classification: 'Official Data',
  },
];
