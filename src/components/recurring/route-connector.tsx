import { StyleSheet, View } from 'react-native';
import { RouteMarker } from '@/components/common/route-marker';
import { colors } from '@/theme/colors';

export function RouteConnector({
  continues,
  fullRoute = false,
  rest = false,
}: {
  continues: boolean;
  fullRoute?: boolean;
  rest?: boolean;
}) {
  return (
    <View pointerEvents="none" style={[styles.column, fullRoute && styles.fullRouteColumn]}>
      {continues && <View style={[styles.line, fullRoute && styles.fullRouteLine]} />}
      {rest ? (
        <View style={styles.restMarker}>
          <View style={styles.restDot} />
        </View>
      ) : fullRoute ? (
        <RouteMarker kind={continues ? 'origin' : 'destination'} />
      ) : (
        <View style={styles.dot} />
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
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
});
