import { StyleSheet, View } from 'react-native';
import { RouteMarker } from '@/components/common/route-marker';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';
import { map, semantic } from '@/theme/tokens';

/**
 * Timeline marker column for recurring routes. `fullRoute` is the driver's whole route (green
 * origin circle → red destination pin); otherwise it is a passenger segment, drawn like the
 * search fields: green pickup dot, three grey dots, red dropoff pin.
 */
export function RouteConnector({
  continues,
  fullRoute = false,
  rest = false,
}: {
  continues: boolean;
  fullRoute?: boolean;
  rest?: boolean;
}) {
  if (!fullRoute && !rest)
    return (
      <View pointerEvents="none" style={styles.segmentColumn}>
        <View style={styles.segmentMarker}>
          {continues ? (
            <View style={styles.pickupDot} />
          ) : (
            <UberGlyph name="pin" size={24} tone="map-dropoff" />
          )}
        </View>
        {continues && (
          <View style={styles.dottedConnector}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.connectorDot} />
            ))}
          </View>
        )}
      </View>
    );
  return (
    <View pointerEvents="none" style={[styles.column, fullRoute && styles.fullRouteColumn]}>
      {continues && <View style={[styles.line, fullRoute && styles.fullRouteLine]} />}
      {rest ? (
        <View style={styles.restMarker}>
          <View style={styles.restDot} />
        </View>
      ) : (
        <RouteMarker kind={continues ? 'origin' : 'destination'} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: 16, alignSelf: 'stretch', alignItems: 'center', paddingTop: 4 },
  line: {
    position: 'absolute',
    top: 9,
    bottom: -9,
    alignSelf: 'center',
    width: 2,
    backgroundColor: colors.primary,
  },
  fullRouteColumn: { width: 24, paddingTop: 0 },
  fullRouteLine: { top: 12, bottom: -12, width: 1, backgroundColor: colors.borderStrong },
  restMarker: { height: 20, justifyContent: 'center', alignItems: 'center' },
  restDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.warning },
  // Passenger segment: same pickup dot, dotted connector and dropoff pin as the search fields.
  segmentColumn: { width: 28, alignSelf: 'stretch', alignItems: 'center' },
  segmentMarker: { height: 24, justifyContent: 'center', alignItems: 'center' },
  pickupDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: map.pickup,
    borderWidth: 4,
    borderColor: semantic['primary-soft'],
  },
  dottedConnector: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  connectorDot: { width: 4.5, height: 4.5, borderRadius: 2.25, backgroundColor: colors.textSubtle },
});
