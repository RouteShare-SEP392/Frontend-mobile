import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { VIETNAM_TERRITORY_ISLANDS } from '@/constants/map-locations';
import { colors, mapColors } from '@/theme/colors';

/** Nhãn Hoàng Sa / Trường Sa trên bản đồ (chuẩn bản đồ Việt Nam) */
export function VietnamTerritoryMarkers() {
  return (
    <>
      {VIETNAM_TERRITORY_ISLANDS.map((island) => (
        <Marker
          key={island.id}
          coordinate={{ latitude: island.latitude, longitude: island.longitude }}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={false}
          zIndex={10}
        >
          <View style={styles.badge}>
            <View style={styles.dot} />
            <Text style={styles.text}>{island.shortLabel}</Text>
          </View>
        </Marker>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: mapColors.territory,
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mapColors.territory,
    marginRight: 4,
  },
  text: {
    fontSize: 9,
    fontWeight: '700',
    color: mapColors.territoryText,
    maxWidth: 120,
  },
});
