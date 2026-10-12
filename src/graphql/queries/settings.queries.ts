import { gql } from '@apollo/client';
export interface AppSettingsResult {
  appSettings: {
    minCostPerKm: number;
    maxCostPerKm: number;
    defaultSearchRadiusMeters: number;
    maxSearchRadiusMeters: number;
    minDepartureLeadMinutes: number;
    maxStopWaitMinutes: number;
    maxWaypointDistanceMeters: number;
  };
}
export const APP_SETTINGS_QUERY = gql`
  query AppSettings {
    appSettings {
      minCostPerKm
      maxCostPerKm
      defaultSearchRadiusMeters
      maxSearchRadiusMeters
      minDepartureLeadMinutes
      maxStopWaitMinutes
      maxWaypointDistanceMeters
    }
  }
`;
