import { StyleSheet } from 'react-native';

export const routeMapStyles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
  },
  webContainer: {
    position: 'relative',
  },
  loadingOverlay: {
    ...(StyleSheet.absoluteFill as object),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  tagRow: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 28,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111827',
  },
  tagMuted: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
  },
  attribution: {
    position: 'absolute',
    right: 8,
    bottom: 4,
    fontSize: 9,
    color: '#6b7280',
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  // Marker shapes/colors match the origin/destination dots used everywhere
  // else in the app (route-address inputs, trip-search-card) — green
  // circle for the pickup point, orange square for the destination.
  originMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#059669',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  destinationMarker: {
    width: 16,
    height: 16,
    borderRadius: 3,
    backgroundColor: '#f97316',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
});
